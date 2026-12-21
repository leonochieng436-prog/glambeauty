import { notFound } from "next/navigation";
import { db, safeDatabaseQuery } from "@/lib/db";
import { kes } from "@/lib/products";
export const metadata = { title:"Your order", robots:{index:false} };
export default async function Order({params}:{params:Promise<{id:string}>}) {
  const { id } = await params;
  const o = await safeDatabaseQuery(() => db.order.findUnique({where:{id},include:{items:true}}), null);
  if (!o) notFound();
  const text = `Hello, my order is ${o.id}, total ${kes(o.total)}.`;
  return <div className="wrap max-w-xl space-y-3"><h1 className="font-display text-4xl">Order placed</h1>
    <p>Your order <strong>#{o.id.slice(-8).toUpperCase()}</strong> has been saved.</p>
    <p>Fulfillment: <b>{o.status==="Delivered"?"Completed":o.status}</b>. Payment: {o.paid ? "confirmed" : "not yet confirmed"} ({o.payment}).</p>
    {o.payment==="M-Pesa" && !o.paid && <p>{o.checkoutId ? "Enter your PIN on your phone, then refresh this page." : "We could not send the M-Pesa prompt. Message us to arrange payment."}</p>}
    {o.items.map(i=><p key={i.id}>{i.qty} x {i.name}: {kes(i.price*i.qty)}</p>)}
    <p>Delivery: {kes(o.delivery)}<br/><b>Total: {kes(o.total)}</b></p>
    <a className="btn" href={`https://wa.me/254738783355?text=${encodeURIComponent(text)}`}>Message us on WhatsApp</a>
    <p className="text-sm">Bookmark this page to check your order status. Refresh it to see updates.</p></div>;
}

