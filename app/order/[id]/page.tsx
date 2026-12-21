import { notFound } from "next/navigation";
import { db, safeDatabaseQuery } from "@/lib/db";
import { kes } from "@/lib/products";

export const metadata = { title: "Your order", robots: { index: false } };

export default async function Order({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await safeDatabaseQuery(
    () => db.order.findUnique({ where: { id }, include: { items: true } }),
    null
  );
  if (!order) notFound();

  const whatsappSetting = await safeDatabaseQuery(
    () => db.siteSetting.findUnique({ where: { key: "whatsapp" }, select: { value: true } }),
    null
  );
  const configuredWhatsapp = whatsappSetting?.value;
  const whatsapp = configuredWhatsapp && /^https:\/\/wa\.me\/\d+$/.test(configuredWhatsapp)
    ? configuredWhatsapp
    : "https://wa.me/254738783355";
  const reference = `#${order.id.slice(-8).toUpperCase()}`;
  const deliveryText = order.payment === "WhatsApp" && order.delivery === 0
    ? "To be confirmed on WhatsApp"
    : kes(order.delivery);
  const message = [
    `Hello GlamifyBeauty, I have placed order ${reference}:`,
    "",
    ...order.items.map(item => `${item.qty} x ${item.name} - ${kes(item.price * item.qty)}`),
    "",
    `Total: ${kes(order.total)}`,
    `Delivery: ${deliveryText}`,
    "",
    "Customer details:",
    `Full name: ${order.name}`,
    `Phone: ${order.phone}`,
    `Email: ${order.email || "Not provided"}`,
    `County: ${order.county}`,
    `Delivery address: ${order.address || "To be shared on WhatsApp"}`,
    ...(order.town ? [`Town: ${order.town}`] : []),
    `Delivery instructions: ${order.notes || "None"}`
  ].join("\n");
  const whatsappUrl = new URL(whatsapp);
  whatsappUrl.searchParams.set("text", message);

  return <div className="wrap max-w-xl space-y-3">
    <h1 className="font-display text-4xl">Order placed</h1>
    <p>Your order <strong>{reference}</strong> has been saved and placed.</p>
    <p>Status: <b>{order.status}</b>. Payment: {order.paid ? "marked paid" : "not yet marked paid"} ({order.payment}).</p>
    {order.items.map(item => <p key={item.id}>{item.qty} x {item.name}: {kes(item.price * item.qty)}</p>)}
    <p>Delivery: {deliveryText}<br/><b>Total: {kes(order.total)}</b></p>
    <a className="btn" href={whatsappUrl.toString()}>Continue on WhatsApp</a>
    <p className="text-sm">Your order is now visible in our admin order queue. Bookmark this page to track its status.</p>
  </div>;
}
