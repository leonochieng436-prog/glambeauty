"use client";
<<<<<<< HEAD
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
=======

import { useEffect, useState } from "react";
import { useCart } from "@/components/cart";
import { kenyaCounties } from "@/lib/kenya-counties";
import { kes } from "@/lib/products";

export default function Checkout() {
  const {items,set,ready} = useCart();
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [county,setCounty] = useState("");
  const [deliveryOption,setDeliveryOption] = useState("matatu");
  const [whatsapp,setWhatsapp] = useState("https://wa.me/254738783355");

>>>>>>> 28eaf96 (first commit)
  useEffect(()=>{
    fetch("/api/storefront-settings").then(async response=>{
      if(!response.ok) throw new Error("Could not load delivery settings.");
      const settings=await response.json();
<<<<<<< HEAD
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
=======
      if(typeof settings.whatsapp==="string" && /^https:\/\/wa\.me\/\d+/.test(settings.whatsapp)) {
        setWhatsapp(settings.whatsapp);
      }
    }).catch(error=>console.error(error));
  },[]);

  const lines=Object.entries(items);
  const sub=lines.reduce((sum,[,item])=>sum+item.price*item.qty,0);
  const isNairobi=county==="Nairobi";
  const deliveryFee=isNairobi&&deliveryOption==="matatu"?150:0;
  const total=sub+deliveryFee;

  function send(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    const form=new FormData(event.currentTarget);
    const name=String(form.get("name")??"").trim();
    const email=String(form.get("email")??"").trim();
    const phone=String(form.get("phone")??"").trim();
    const address=String(form.get("address")??"").trim();
    const instructions=String(form.get("instructions")??"").trim();
    const selectedCounty=String(form.get("county")??"").trim();
    const selectedDelivery=String(form.get("delivery")??"").trim();
    const normalizedPhone=phone.replace(/\D/g,"").replace(/^0/,"254");

    if(!name) {
      setError("Enter your full name.");
      setBusy(false);
      return;
    }
    if(!/^254[17]\d{8}$/.test(normalizedPhone)) {
      setError("Enter a Kenyan phone number, such as 0712 345 678.");
      setBusy(false);
      return;
    }
    if(email&&!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address or leave it blank.");
      setBusy(false);
      return;
    }
    if(!kenyaCounties.includes(selectedCounty as typeof kenyaCounties[number])) {
      setError("Select your county.");
      setBusy(false);
      return;
    }

    const itemsText=lines.map(([,item])=>`${item.qty} x ${item.name} - ${kes(item.price*item.qty)}`).join("\n");
    const deliveryText=selectedCounty==="Nairobi"
      ? selectedDelivery==="matatu"
        ? "Matatu - KES 150"
        : "Rider - delivery price confirmed on WhatsApp"
      : "Outside Nairobi - delivery billed separately when contacted";
    const message=[
      "Hello GlamifyBeauty, I would like to place an order:",
      "",
      itemsText,
      "",
      `Subtotal: ${kes(sub)}`,
      selectedCounty==="Nairobi"&&selectedDelivery==="matatu"
        ? `Estimated total: ${kes(total)}`
        : "Delivery: to be confirmed",
      "",
      "Customer details:",
      `Full name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email||"Not provided"}`,
      `County: ${selectedCounty}`,
      `Delivery address: ${address||"Not provided"}`,
      `Delivery instructions: ${instructions||"Not provided"}`,
      `Delivery option: ${deliveryText}`
    ].join("\n");

    const url=new URL(whatsapp);
    url.searchParams.set("text",message);
    window.open(url.toString(),"_blank","noopener,noreferrer");
    setBusy(false);
  }

  if(!ready) return <p className="wrap">Loading your cart…</p>;
  if(!lines.length) return <p className="wrap">Your cart is empty. <a className="underline" href="/shop">Browse the shop</a>.</p>;

  return <div className="wrap grid gap-10 md:grid-cols-2">
    <section>
      <h1 className="mb-4 font-display text-3xl">Your cart</h1>
      {lines.map(([slug,item])=><div key={slug} className="flex items-center justify-between gap-3 border-b py-3">
        <span>{item.name}<br/>{kes(item.price*item.qty)}</span>
        <span className="flex items-center gap-3">
          <button type="button" aria-label="Decrease" onClick={()=>set(slug,{...item,qty:item.qty-1})}>−</button>
          {item.qty}
          <button type="button" aria-label="Increase" onClick={()=>set(slug,{...item,qty:item.qty+1})}>+</button>
          <button type="button" className="text-red" onClick={()=>set(slug,null)}>Remove</button>
        </span>
      </div>)}
      <p className="mt-4">
        Subtotal: {kes(sub)}<br/>
        {isNairobi&&deliveryOption==="matatu"?<>Matatu delivery: {kes(150)}<br/><b>Estimated total: {kes(total)}</b></>:
          isNairobi?<>Rider delivery: to be confirmed</>:
          county?<>Delivery outside Nairobi: billed separately</>:<>Select your county for delivery options</>}
      </p>
    </section>
    <form onSubmit={send} className="space-y-3">
      <h2 className="font-display text-3xl">Delivery details</h2>
      <input className="field" name="name" type="text" placeholder="Full name" aria-label="Full name" required/>
      <input className="field" name="phone" type="tel" placeholder="Phone number" aria-label="Phone number" required/>
      <input className="field" name="email" type="email" placeholder="Email (optional)" aria-label="Email (optional)"/>
      <select className="field" name="county" aria-label="County" value={county} onChange={event=>setCounty(event.target.value)} required>
        <option value="">Select county</option>
        {kenyaCounties.map(name=><option key={name} value={name}>{name}</option>)}
      </select>
      {isNairobi&&<fieldset className="space-y-2">
        <legend className="mb-2 font-medium">Nairobi delivery option</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="delivery" value="matatu" checked={deliveryOption==="matatu"} onChange={()=>setDeliveryOption("matatu")}/>
          Matatu - KES 150
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="delivery" value="rider" checked={deliveryOption==="rider"} onChange={()=>setDeliveryOption("rider")}/>
          Rider - delivery price confirmed on WhatsApp
        </label>
      </fieldset>}
      {!isNairobi&&county&&<p className="text-sm">Delivery outside Nairobi is billed separately when our team contacts you.</p>}
      <input className="field" name="address" type="text" placeholder="Delivery address (optional)" aria-label="Delivery address (optional)"/>
      <textarea className="field" name="instructions" placeholder="Delivery instructions (optional)" aria-label="Delivery instructions (optional)"/>
      {error&&<p role="alert" className="text-red">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy?"Opening WhatsApp…":"Checkout via WhatsApp"}</button>
    </form>
>>>>>>> 28eaf96 (first commit)
  </div>;
}
