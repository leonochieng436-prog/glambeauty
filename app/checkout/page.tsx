"use client";
import { useCart } from "@/components/cart";
import { useState } from "react";
import { placeOrder } from "./actions";
import { delivery, kes } from "@/lib/products";
import { useEffect } from "react";
const fields = [["name","Full name","text"],["email","Email","email"],["phone","Phone number","tel"],["county","County","text"],["town","Town","text"],["address","Delivery address","text"]];
export default function Checkout() {
  const {items,set,ready} = useCart();
  const [error,setError] = useState(""); const [busy,setBusy] = useState(false);
  const [deliveryFee,setDeliveryFee] = useState(300);
  const [freeThreshold,setFreeThreshold] = useState(5000);
  useEffect(()=>{
    fetch("/api/storefront-settings").then(async response=>{
      if(!response.ok) throw new Error("Could not load delivery settings.");
      const settings=await response.json();
      const fee=Number(settings.deliveryFee??300),threshold=Number(settings.freeDeliveryThreshold??5000);
      if(Number.isSafeInteger(fee)&&fee>=0) setDeliveryFee(fee);
      if(Number.isSafeInteger(threshold)&&threshold>=0) setFreeThreshold(threshold);
    }).catch(error=>console.error(error));
  },[]);
  const lines = Object.entries(items);
  const sub = lines.reduce((s,[,i])=>s+i.price*i.qty,0);
  async function send(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const res = await placeOrder(lines.map(([slug,i])=>[slug,i.qty]), new FormData(e.currentTarget));
    if (!res.id) { setError(res.error ?? "Try again."); setBusy(false); return; }
    lines.forEach(([slug])=>set(slug,null));
    window.location.href = `/order/${res.id}`;
  }
  if (!ready) return <p className="wrap">Loading your cart…</p>;
  if (!lines.length) return <p className="wrap">Your cart is empty. <a className="underline" href="/shop">Browse the shop</a>.</p>;
  return <div className="wrap grid gap-10 md:grid-cols-2">
    <section><h1 className="mb-4 font-display text-3xl">Your cart</h1>
      {lines.map(([slug,i])=><div key={slug} className="flex items-center justify-between gap-3 border-b py-3">
        <span>{i.name}<br/>{kes(i.price*i.qty)}</span>
        <span className="flex items-center gap-3"><button aria-label="Decrease" onClick={()=>set(slug,{...i,qty:i.qty-1})}>−</button>{i.qty}<button aria-label="Increase" onClick={()=>set(slug,{...i,qty:i.qty+1})}>+</button><button className="text-red" onClick={()=>set(slug,null)}>Remove</button></span></div>)}
      <p className="mt-4">Subtotal: {kes(sub)}<br/>Delivery: {kes(delivery(sub,deliveryFee,freeThreshold))}<br/><b>Total: {kes(sub+delivery(sub,deliveryFee,freeThreshold))}</b></p></section>
    <form onSubmit={send} className="space-y-3"><h2 className="font-display text-3xl">Delivery details</h2>
      {fields.map(([n,l,t])=><input key={n} className="field" name={n} type={t} placeholder={l} aria-label={l} required/>)}
      <textarea className="field" name="notes" placeholder="Delivery instructions (optional)" aria-label="Delivery instructions"/>
      <select className="field" name="payment" aria-label="Payment method"><option>M-Pesa</option><option>Cash on delivery</option><option>Bank transfer</option></select>
      {error && <p role="alert" className="text-red">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? "Placing order…" : "Place order"}</button></form>
  </div>;
}
