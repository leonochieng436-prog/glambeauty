"use server";
import { db } from "@/lib/db";
import { delivery } from "@/lib/products";
import { stkPush } from "@/lib/mpesa";
export async function placeOrder(cart:[string,number][], form:FormData): Promise<{id?:string;error?:string}> {
  const get = (k:string) => String(form.get(k) ?? "").trim().slice(0,300);
  const [name,email,phone,county,town,address,notes,payment] = ["name","email","phone","county","town","address","notes","payment"].map(get);
  const msisdn = phone.replace(/\D/g,"").replace(/^0/,"254");
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !county || !town || !address) return {error:"Fill in every delivery field with a valid email."};
  if (!/^254[17]\d{8}$/.test(msisdn)) return {error:"Enter a Kenyan phone number, such as 0712 345 678."};
  if (!["M-Pesa","Cash on delivery","Bank transfer"].includes(payment)) return {error:"Choose a payment method."};
  if (!cart.length || cart.length>50 || cart.some(([,q])=>!Number.isInteger(q)||q<1)) return {error:"Your cart is invalid."};
  let order;
  try {
    order = await db.$transaction(async tx => {
      const items = [];
      for (const [slug,qty] of cart) {
        const r = await tx.product.updateMany({where:{slug,active:true,stock:{gte:qty}},data:{stock:{decrement:qty}}});
        if (!r.count) throw new Error("stock");
        const p = await tx.product.findUniqueOrThrow({where:{slug}});
        items.push({slug,qty,name:p.name,price:p.price});
      }
      const sub = items.reduce((s,i)=>s+i.price*i.qty,0);
      return tx.order.create({data:{name,email,phone:msisdn,county,town,address,notes,payment,delivery:delivery(sub),total:sub+delivery(sub),items:{create:items}}});
    });
  } catch (e) {
    return {error:(e as Error).message==="stock" ? "Something in your cart is no longer available in that quantity." : "We could not save your order. Try again."};
  }
  if (payment==="M-Pesa") try {
    const res = await stkPush(msisdn,order.total,order.id);
    if (res.CheckoutRequestID) await db.order.update({where:{id:order.id},data:{checkoutId:res.CheckoutRequestID}});
  } catch {}
  return {id:order.id};
}
