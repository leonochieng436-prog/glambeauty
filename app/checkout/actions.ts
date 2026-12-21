"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { kenyaCounties } from "@/lib/kenya-counties";
import { delivery } from "@/lib/products";
import { stkPush } from "@/lib/mpesa";
export async function placeOrder(cart:[string,number][], form:FormData): Promise<{id?:string;error?:string}> {
  const get = (k:string) => String(form.get(k) ?? "").trim().slice(0,300);
  const [name,email,phone,county,town,address,notes,payment] = ["name","email","phone","county","town","address","notes","payment"].map(get);
  const msisdn = phone.replace(/\D/g,"").replace(/^0/,"254");
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !kenyaCounties.includes(county as typeof kenyaCounties[number]) || !town || !address) return {error:"Enter your contact details, a valid email, and complete delivery details."};
  if (!/^254[17]\d{8}$/.test(msisdn)) return {error:"Enter a Kenyan phone number, such as 0712 345 678."};
  if (!["M-Pesa","Cash on delivery","Bank transfer"].includes(payment)) return {error:"Choose a payment method."};
  if (!cart.length || cart.length>50 || cart.some(([,q])=>!Number.isInteger(q)||q<1)) return {error:"Your cart is invalid."};
  let order;
  try {
    order = await db.$transaction(async tx => {
      const items = [];
      const stockChanges:{slug:string;name:string;qty:number;previous:number;next:number}[] = [];
      for (const [slug,qty] of cart) {
        const before = await tx.product.findFirst({where:{slug,active:true}});
        const r = await tx.product.updateMany({where:{slug,active:true,stock:{gte:qty}},data:{stock:{decrement:qty}}});
        if (!r.count) throw new Error("stock");
        const p = await tx.product.findUniqueOrThrow({where:{slug}});
        items.push({slug,qty,name:p.name,price:p.price});
        stockChanges.push({slug,name:p.name,qty,previous:before?.stock??p.stock+qty,next:p.stock});
      }
      const sub = items.reduce((s,i)=>s+i.price*i.qty,0);
      const deliverySettings=await tx.siteSetting.findMany({where:{key:{in:["deliveryFee","freeDeliveryThreshold"]}}});
      const settingValues=Object.fromEntries(deliverySettings.map(setting=>[setting.key,setting.value]));
      const fee=Number(settingValues.deliveryFee??300);
      const threshold=Number(settingValues.freeDeliveryThreshold??5000);
      if(!Number.isSafeInteger(fee)||fee<0||!Number.isSafeInteger(threshold)||threshold<0) throw new Error("delivery_settings");
      const deliveryFee=delivery(sub,fee,threshold);
      const order=await tx.order.create({data:{name,email,phone:msisdn,county,town,address,notes,payment,delivery:deliveryFee,total:sub+deliveryFee,items:{create:items}}});
      await tx.orderEvent.create({data:{orderId:order.id,from:null,to:"Pending",actor:"Checkout system",note:"Order placed"}});
      for (const change of stockChanges) await tx.inventoryMovement.create({data:{
        productSlug:change.slug,productName:change.name,previous:change.previous,
        change:-change.qty,next:change.next,reason:`Reserved for order ${order.id}`,actor:"Checkout system"
      }});
      return order;
    });
  } catch (e) {
    return {error:(e as Error).message==="stock" ? "Something in your cart is no longer available in that quantity." : (e as Error).message==="delivery_settings"?"Delivery settings are invalid. Contact support.":"We could not save your order. Try again."};
  }
  revalidatePath("/admin");
  if (payment==="M-Pesa") try {
    const res = await stkPush(msisdn,order.total,order.id);
    if (res.CheckoutRequestID) await db.order.update({where:{id:order.id},data:{checkoutId:res.CheckoutRequestID}});
  } catch {}
  return {id:order.id};
}
