"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart";
import { kenyaCounties } from "@/lib/kenya-counties";
import { kes } from "@/lib/products";
import { placeOrder } from "./actions";

export default function Checkout() {
  const router = useRouter();
  const {items,set,ready} = useCart();
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [county,setCounty] = useState("");
  const [deliveryOption,setDeliveryOption] = useState("matatu");
  const [whatsapp,setWhatsapp] = useState("https://wa.me/254738783355");

  useEffect(()=>{
    fetch("/api/storefront-settings").then(async response=>{
      if(!response.ok) throw new Error("Could not load delivery settings.");
      const settings=await response.json();
      if(typeof settings.whatsapp==="string" && /^https:\/\/wa\.me\/\d+$/.test(settings.whatsapp)) {
        setWhatsapp(settings.whatsapp);
      }
    }).catch(error=>console.error(error));
  },[]);

  const lines=Object.entries(items);
  const sub=lines.reduce((sum,[,item])=>sum+item.price*item.qty,0);
  const isNairobi=county==="Nairobi";
  const deliveryFee=isNairobi&&deliveryOption==="matatu"?150:0;
  const total=sub+deliveryFee;

  async function send(event:React.FormEvent<HTMLFormElement>) {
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

    const whatsappWindow=window.open("about:blank","_blank");
    try {
      const cart=lines.map(([slug,item]):[string,number]=>[slug,item.qty]);
      let result:Awaited<ReturnType<typeof placeOrder>>;
      try {
        result=await placeOrder(cart,form);
      } catch {
        whatsappWindow?.close();
        setError("We could not save your order. Please try again.");
        return;
      }
      if(result.error||!result.id) {
        whatsappWindow?.close();
        setError(result.error||"We could not confirm that your order was saved. Please try again.");
        return;
      }

      const orderTotal=result.total??total;
      const orderDelivery=result.delivery??deliveryFee;
      const itemsText=(result.items??[]).map(item=>`${item.qty} x ${item.name} - ${kes(item.price*item.qty)}`).join("\n");
      const deliveryText=orderDelivery>0
        ? kes(orderDelivery)
        : "To be confirmed on WhatsApp";
      const message=[
        `Hello GlamifyBeauty, I have placed order #${result.id.slice(-8).toUpperCase()}:`,
        "",
        itemsText,
        "",
        `Subtotal: ${kes(result.subtotal??orderTotal-orderDelivery)}`,
        `Delivery: ${deliveryText}`,
        `Total: ${kes(orderTotal)}`,
        "",
        "Customer details:",
        `Full name: ${name}`,
        `Phone: ${phone}`,
        `Email: ${email||"Not provided"}`,
        `County: ${selectedCounty}`,
        `Delivery address: ${address||"To be shared on WhatsApp"}`,
        `Delivery instructions: ${instructions||"None"}`
      ].join("\n");
      const url=new URL(whatsapp);
      url.searchParams.set("text",message);
      if(whatsappWindow&&!whatsappWindow.closed) {
        whatsappWindow.opener=null;
        whatsappWindow.location.href=url.toString();
      }
      for(const [slug] of lines) set(slug,null);
      router.push(`/order/${encodeURIComponent(result.id)}`);
    } finally {
      setBusy(false);
    }
  }

  if(!ready) return <p className="wrap">  Loading your cart…</p>;
  if(!lines.length) return <p className="wrap">Your cart is empty. <a className="underline" href="/shop">Browse the shop</a>.</p>;

  return <div className="wrap grid gap-10 md:grid-cols-2">
    <section>
      <h1 className="mb-4 font-display text-3xl">Your cart</h1>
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
      <button className="btn w-full" disabled={busy}>{busy?"Saving order and opening WhatsApp…":"Checkout via WhatsApp"}</button>
    </form>
  </div>;
}

