"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { kenyaCounties } from "@/lib/kenya-counties";

export async function placeOrder(
  cart: [string, number][],
  form: FormData
): Promise<{
  id?: string;
  subtotal?: number;
  total?: number;
  delivery?: number;
  items?: { name: string; qty: number; price: number }[];
  error?: string;
}> {
  const get = (key: string) => String(form.get(key) ?? "").trim().slice(0, 1000);
  const name = get("name");
  const email = get("email");
  const phone = get("phone");
  const county = get("county");
  const deliveryOption = get("delivery");
  const address = get("address");
  const notes = get("instructions");
  const msisdn = phone.replace(/\D/g, "").replace(/^0/, "254");

  if (!name || (email && !/^\S+@\S+\.\S+$/.test(email))) {
    return { error: "Enter your name and a valid email address, or leave email blank." };
  }
  if (!kenyaCounties.includes(county as (typeof kenyaCounties)[number])) {
    return { error: "Select a valid county." };
  }
  if (!/^254[17]\d{8}$/.test(msisdn)) {
    return { error: "Enter a Kenyan phone number, such as 0712 345 678." };
  }
  if (county === "Nairobi" && !["matatu", "rider"].includes(deliveryOption)) {
    return { error: "Choose a Nairobi delivery option." };
  }
  if (
    !Array.isArray(cart) ||
    cart.length === 0 ||
    cart.length > 50 ||
    cart.some(item =>
      !Array.isArray(item) ||
      item.length !== 2 ||
      typeof item[0] !== "string" ||
      !item[0] ||
      !Number.isSafeInteger(item[1]) ||
      item[1] < 1
    )
  ) {
    return { error: "Your cart is invalid." };
  }
  if (new Set(cart.map(([slug]) => slug)).size !== cart.length) {
    return { error: "Your cart contains duplicate products. Please refresh and try again." };
  }

  const deliveryFee = county === "Nairobi" && deliveryOption === "matatu" ? 150 : 0;
  let saved: {
    order: { id: string; total: number; delivery: number };
    subtotal: number;
    items: { slug: string; qty: number; name: string; price: number }[];
  };
  try {
    saved = await db.$transaction(async tx => {
      const items: { slug: string; qty: number; name: string; price: number }[] = [];
      const stockChanges: { slug: string; name: string; qty: number; previous: number; next: number }[] = [];

      for (const [slug, qty] of cart) {
        const before = await tx.product.findFirst({ where: { slug, active: true } });
        const result = await tx.product.updateMany({
          where: { slug, active: true, stock: { gte: qty } },
          data: { stock: { decrement: qty } }
        });
        if (!result.count || !before) throw new Error("stock");
        const product = await tx.product.findUniqueOrThrow({ where: { slug } });
        items.push({ slug, qty, name: product.name, price: product.price });
        stockChanges.push({
          slug,
          name: product.name,
          qty,
          previous: before.stock,
          next: product.stock
        });
      }

      const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
      const order = await tx.order.create({
        data: {
          name,
          email: email || null,
          phone: msisdn,
          county,
          town: null,
          address: address || null,
          notes,
          payment: "WhatsApp",
          delivery: deliveryFee,
          total: subtotal + deliveryFee,
          status: "Placed",
          items: { create: items }
        }
      });

      await tx.orderEvent.create({
        data: {
          orderId: order.id,
          from: null,
          to: "Placed",
          actor: "Checkout system",
          note: "Order placed via WhatsApp checkout"
        }
      });

      for (const change of stockChanges) {
        await tx.inventoryMovement.create({
          data: {
            productSlug: change.slug,
            productName: change.name,
            previous: change.previous,
            change: -change.qty,
            next: change.next,
            reason: `Reserved for order ${order.id}`,
            actor: "Checkout system"
          }
        });
      }

      return { order, subtotal, items };
    }, { isolationLevel: "Serializable" });

  } catch (error) {
    if (error instanceof Error && error.message === "stock") {
      return { error: "Something in your cart is no longer available in that quantity." };
    }
    console.error("Checkout order creation failed.", error);
    return { error: "We could not save your order. Please try again." };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/order/${saved.order.id}`);
  return {
    id: saved.order.id,
    subtotal: saved.subtotal,
    total: saved.order.total,
    delivery: saved.order.delivery,
    items: saved.items.map(({ name, qty, price }) => ({ name, qty, price }))
  };
}
