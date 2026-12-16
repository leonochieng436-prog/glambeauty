import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { categories, kes, type Product } from "@/lib/products";
import { login, saveProduct, updateOrder } from "./actions";
export const dynamic = "force-dynamic";
export const metadata = { title:"Admin", robots:{index:false} };
function ProductForm({p}:{p?:Product}) {
  return <form action={saveProduct} className="grid gap-2 py-3 md:grid-cols-3">
    <input type="hidden" name="slug" value={p?.slug ?? ""}/>
    {(["name","brand","price","was","stock","image","about","use"] as const).map(k=><label key={k} className="text-sm">{({was:"Previous price",image:"Image URL (https)",use:"How to use"} as Record<string,string>)[k] ?? k}
      <input className="field" name={k} defaultValue={p?.[k] ?? ""} type={["price","was","stock"].includes(k)?"number":"text"} min="0" required={["name","brand","price","stock"].includes(k)}/></label>)}
    <label className="text-sm">category<select className="field" name="category" defaultValue={p?.category}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
    <p className="flex gap-4">{([["isNew","New"],["best","Best seller"],["active","Published"]] as const).map(([k,l])=><label key={k}><input type="checkbox" name={k} defaultChecked={p ? !!p[k] : k==="active"}/> {l}</label>)}</p>
    <button className="btn">{p ? "Save changes" : "Add product"}</button></form>;
}
export default async function Admin() {
  if (!(await isAdmin())) return <form action={login} className="wrap max-w-sm space-y-3"><h1 className="font-display text-3xl">Admin sign in</h1>
    <input className="field" type="password" name="password" aria-label="Password" required/><button className="btn">Sign in</button></form>;
  const [orders,products,revenue,count,pending] = await Promise.all([
    db.order.findMany({orderBy:{createdAt:"desc"},take:50,include:{items:true}}), db.product.findMany({orderBy:{name:"asc"}}),
    db.order.aggregate({_sum:{total:true},where:{paid:true,status:{not:"Cancelled"}}}), db.order.count(), db.order.count({where:{status:"Pending"}})]);
  return <div className="wrap space-y-8"><h1 className="font-display text-4xl">Dashboard</h1>
    <p>Paid revenue: <b>{kes(revenue._sum.total ?? 0)}</b>. Orders: {count} ({pending} pending). Low stock: {products.filter(p=>p.stock<5).map(p=>p.name).join(", ") || "none"}.</p>
    <section><h2 className="font-display text-2xl">Latest orders</h2>{orders.map(o=><form key={`${o.id}${o.status}${o.paid}`} action={updateOrder} className="space-y-2 border-b py-3">
      <input type="hidden" name="id" value={o.id}/>
      <p>{o.createdAt.toLocaleDateString("en-KE")} · {o.name}, {o.phone}, {o.address}, {o.town}, {o.county}. {o.payment}, {kes(o.total)}<br/>{o.items.map(i=>`${i.qty} x ${i.name}`).join(", ")} {o.notes}</p>
      <p className="flex flex-wrap items-center gap-3"><select name="status" defaultValue={o.status} aria-label="Status" className="border p-2">{["Pending","Confirmed","Processing","Shipped","Delivered","Cancelled"].map(s=><option key={s}>{s}</option>)}</select>
      <label><input type="checkbox" name="paid" defaultChecked={o.paid}/> Paid</label><input name="reference" defaultValue={o.reference ?? ""} placeholder="Payment reference" className="border p-2"/><button className="btn">Update</button></p></form>)}</section>
    <section><h2 className="font-display text-2xl">Products</h2><details><summary className="py-2 font-semibold">Add a product</summary><ProductForm/></details>
      {products.map(p=><details key={p.slug} className="border-b"><summary className="py-2">{p.name} ({p.stock} in stock)</summary><ProductForm p={p}/></details>)}</section></div>;
}
