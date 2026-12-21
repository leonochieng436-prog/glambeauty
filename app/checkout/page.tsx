"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart";
import { placeOrder } from "./actions";
import { kenyaCounties } from "@/lib/kenya-counties";
import { delivery, kes } from "@/lib/products";

export default function Checkout() {
  const router = useRouter();
  const {items,set,ready} = useCart();
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [county,setCounty] = useState("");
  const [deliveryPricing,setDeliveryPricing] = useState({fee:300,threshold:5000});

  useEffect(()=>{
    fetch("/api/storefront-settings").then(async response=>{
      if(!response.ok) throw new Error("Could not load delivery settings.");
      const settings=await response.json();
      const fee=Number(settings.deliveryFee??300);
      const threshold=Number(settings.freeDeliveryThreshold??5000);
      if(!Number.isSafeInteger(fee)||fee<0||!Number.isSafeInteger(threshold)||threshold<0) throw new Error("Delivery settings are invalid.");
      setDeliveryPricing({fee,threshold});
    }).catch(error=>console.error(error));
  },[]);

  const lines=Object.entries(items);
  const sub=lines.reduce((sum,[,item])=>sum+item.price*item.qty,0);
  const deliveryFee=delivery(sub,deliveryPricing.fee,deliveryPricing.threshold);
  const total=sub+deliveryFee;

  async function send(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form=new FormData(event.currentTarget);
    try {
      const result=await placeOrder(lines.map(([slug,item])=>[slug,item.qty]),form);
      if(result.error) {
        setError(result.error);
        return;
      }
      if(!result.id) {
        setError("We could not confirm that your order was saved. Please try again.");
        return;
      }
      for(const [slug] of lines) set(slug,null);
      router.push(`/order/${encodeURIComponent(result.id)}`);
    } catch {
      setError("We could not submit your order. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if(!ready) return <p className="wrap">  Loading your cart…</p>;
  if(!lines.length) return <p className="wrap">Your cart is empty. <a className="underline" href="/shop">Browse the shop</a>.</p>;

  return <div className="wrap grid gap-10 md:grid-cols-2">
    <section>
      <h1 className="mb-4 font-display text-3xl">Order summary</h1>
      {lines.map(([slug,item])=><div key={slug} className="flex items-center justify-between gap-3 border-b py-3">
        <span>{item.name}<br/>{kes(item.price*item.qty)}</span>
        <span className="flex items-center gap-3">
          <button type="button" aria-label="Decrease" onClick={()=>set(slug,{...item,qty:item.qty-1})}>          −</button>
          {item.qty}
          <button type="button" aria-label="Increase" onClick={()=>set(slug,{...item,qty:item.qty+1})}>+</button>
          <button type="button" className="text-red" onClick={()=>set(slug,null)}>Remove</button>
        </span>
      </div>)}
      <p className="mt-4">
        Subtotal: {kes(sub)}<br/>
        Delivery: {kes(deliveryFee)}<br/>
        <b>Estimated total: {kes(total)}</b>
      </p>
    </section>
    <form onSubmit={event=>{void send(event);}} className="space-y-3">
      <h2 className="font-display text-3xl">Delivery details</h2>
      <input className="field" name="name" type="text" placeholder="Full name" aria-label="Full name" required/>
      <input className="field" name="phone" type="tel" placeholder="Phone number" aria-label="Phone number" required/>
      <input className="field" name="email" type="email" placeholder="Email address" aria-label="Email address" required/>
      <select className="field" name="county" aria-label="County" value={county} onChange={event=>setCounty(event.target.value)} required>
        <option value="">Select county</option>
        {kenyaCounties.map(name=><option key={name} value={name}>{name}</option>)}
      </select>
      <input className="field" name="town" type="text" placeholder="Town or city" aria-label="Town or city" required/>
      <input className="field" name="address" type="text" placeholder="Delivery address" aria-label="Delivery address" required/>
      <textarea className="field" name="notes" placeholder="Delivery instructions (optional)" aria-label="Delivery instructions (optional)"/>
      <select className="field" name="payment" aria-label="Payment method" defaultValue="" required>
        <option value="" disabled>Select payment method</option>
        <option value="M-Pesa">M-Pesa</option>
        <option value="Cash on delivery">Cash on delivery</option>
        <option value="Bank transfer">Bank transfer</option>
      </select>
      {error&&<p role="alert" className="text-red">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy?"Placing order…":"Place order"}</button>
    </form>
  </div>;
}

