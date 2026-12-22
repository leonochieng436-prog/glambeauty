import Link from "next/link";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { kes } from "@/lib/products";
import { AdminNavigation } from "@/components/admin-navigation";
import { adjustInventory, login, restorePolicyRevision, savePolicy, saveProduct, saveSettings, setSubscriberStatus, updateOrder, updateProductStatus } from "./actions";
import { BulkDeleteProducts, SelectAllProducts } from "@/components/bulk-delete-products";
import { PolicyEditor } from "@/components/policy-editor";
import { CloudinaryImageInput } from "@/components/cloudinary-image-input";
import { ProductGalleryInput } from "@/components/product-gallery-input";
import { ProductCsvImport } from "@/components/product-csv-import";
import { legalDrafts } from "@/lib/legal-drafts";
import type { Product } from "@prisma/client";

export const dynamic = "force-dynamic";
export const metadata = {title:"Admin",robots:{index:false}};

const money = (value:number) => kes(value);
const date = (value:Date) => value.toLocaleString("en-KE",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Nairobi"});
const allowed:Record<string,string[]> = {Placed:["Confirmed","Cancelled"],Pending:["Confirmed","Cancelled"],Confirmed:["Processing","Cancelled"],Processing:["Shipped","Cancelled"],Shipped:["Delivered"],Delivered:[],Cancelled:[]};

function ProductForm({product}:{product?:Product}) {
  const fields:[keyof Product,string,string][] = [
    ["name","Product name","text"],["slug","Slug","text"],["sku","SKU","text"],
    ["brand","Brand","text"],["category","Category","text"],["subcategory","Subcategory","text"],["price","Selling price (KES)","number"],
    ["was","Previous price (KES)","number"],["costPrice","Cost price (KES)","number"],
    ["stock","Stock quantity","number"],["lowStockThreshold","Low-stock threshold","number"],
    ["about","Short description","textarea"],["use","How to use","textarea"],
    ["ingredients","Ingredients (manufacturer-provided)","textarea"],["size","Size or volume","text"],
    ["specifications","Product specifications","textarea"]
  ];
  return <form action={saveProduct} className="admin-form-grid">
    {fields.map(([key,label,type])=><label key={key} className={["about","use","ingredients","specifications"].includes(key)?"admin-wide":""}>{label}
      {type==="textarea"?<textarea className="field" name={key} rows={3} defaultValue={product?.[key]?.toString()??""}/>:<input className="field" name={key} type={type} min={type==="number"?"0":undefined} defaultValue={product?.[key]===null ? "" : product?.[key]?.toString() ?? ""} readOnly={!!product&&key==="slug"} required={["name","brand","category","price","stock"].includes(key)}/>}
    </label>)}
    <CloudinaryImageInput name="image" label="Product image URL (HTTPS)" image={product?.image} folder="products"/>
    <ProductGalleryInput images={product?.galleryImages ?? []}/>
    <div className="admin-checks admin-wide">
      <label><input type="checkbox" name="best" defaultChecked={product?.best}/> Bestseller</label>
      <label><input type="checkbox" name="isNew" defaultChecked={product?.isNew}/> New arrival</label>
      <label><input type="checkbox" name="active" defaultChecked={product?.active ?? true}/> Published</label>
    </div>
    <div className="admin-wide"><button className="admin-primary">{product?"Save product":"Create product"}</button></div>
  </form>;
}

function PageTitle({eyebrow,title,description}:{eyebrow:string;title:string;description:string}) {
  return <div className="admin-page-title"><div><p>{eyebrow}</p><h1>{title}</h1><span>{description}</span></div></div>;
}
function Stat({label,value,detail}:{label:string;value:string;detail:string}) {
  return <article className="admin-stat"><p>{label}</p><strong>{value}</strong><span>{detail}</span></article>;
}
function Empty({children}:{children:string}) {
  return <div className="admin-empty">{children}</div>;
}

async function Dashboard() {
  const since=new Date(Date.now()-7*24*60*60*1000);
  const [orders,products,totalOrders,pendingOrders,revenue,customers,paidOrders,salesOrders] = await Promise.all([
    db.order.findMany({orderBy:{createdAt:"desc"},take:8,include:{items:true}}),
    db.product.findMany({select:{slug:true,name:true,stock:true,lowStockThreshold:true}}),
    db.order.count(),
    db.order.count({where:{status:{in:["Placed","Pending"]}}}),
    db.order.aggregate({_sum:{total:true},where:{paid:true,status:{not:"Cancelled"}}}),
    db.order.findMany({distinct:["phone"],select:{phone:true}}),
    db.order.findMany({where:{paid:true,status:{not:"Cancelled"}},select:{items:{select:{slug:true,name:true,price:true,qty:true}}}}),
    db.order.findMany({where:{paid:true,status:{not:"Cancelled"},createdAt:{gte:since}},select:{createdAt:true,total:true}})
  ]);
  const lowStock = products.filter(p=>p.stock<=p.lowStockThreshold);
  const best = new Map<string,{name:string;units:number;revenue:number}>();
  for (const order of paidOrders) for (const item of order.items) {
    const current=best.get(item.slug) ?? {name:item.name,units:0,revenue:0};
    current.units+=item.qty; current.revenue+=item.price*item.qty; best.set(item.slug,current);
  }
  const topProducts = Array.from(best.entries()).sort((a,b)=>b[1].units-a[1].units).slice(0,5);
  const maxUnits=Math.max(1,...topProducts.map(([,p])=>p.units));
  const dateKey=(d:Date)=>new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Nairobi",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);
  const days=new Map<string,{label:string;revenue:number;orders:number}>();
  for(let offset=6;offset>=0;offset--){const d=new Date(Date.now()-offset*24*60*60*1000);days.set(dateKey(d),{label:d.toLocaleDateString("en-KE",{weekday:"short",day:"numeric",timeZone:"Africa/Nairobi"}),revenue:0,orders:0});}
  for(const order of salesOrders){const day=days.get(dateKey(order.createdAt));if(day){day.revenue+=order.total;day.orders++;}}
  const maxRevenue=Math.max(1,...Array.from(days.values()).map(day=>day.revenue));
  return <>
    <PageTitle eyebrow="STORE OVERVIEW" title="Dashboard" description="A live view of GlamifyBeauty operations and sales."/>
    <div className="admin-stats">
      <Stat label="Value marked paid" value={money(revenue._sum.total??0)} detail="Includes orders marked paid when confirmed"/>
      <Stat label="Total orders" value={totalOrders.toLocaleString()} detail={`${pendingOrders} awaiting confirmation`}/>
      <Stat label="Customers" value={customers.length.toLocaleString()} detail="Unique customer phone numbers"/>
      <Stat label="Products" value={(await db.product.count()).toLocaleString()} detail={`${lowStock.length} at or below low-stock threshold`}/>
    </div>
    <section className="admin-panel admin-sales-panel"><div className="admin-panel-heading"><div><p>LAST 7 DAYS · ORDERS MARKED PAID</p><h2>Paid order trend</h2></div><strong>{money(salesOrders.reduce((sum,o)=>sum+o.total,0))}</strong></div><div className="admin-sales-chart">{Array.from(days.entries()).map(([key,day])=><div key={key} title={`${day.label}: ${money(day.revenue)} · ${day.orders} orders`}><div className="sales-bar-track"><i style={{height:`${day.revenue?Math.max(4,Math.round(day.revenue/maxRevenue*100)):0}%`}}/></div><span>{day.label}</span><small>{day.orders} orders</small></div>)}</div></section>
    <div className="admin-columns">
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><p>ORDER MANAGEMENT</p><h2>Recent orders</h2></div><Link href="/admin?view=orders">All orders →</Link></div>
        {orders.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>
          {orders.map(order=><tr key={order.id}><td><strong>#{order.id.slice(-8).toUpperCase()}</strong></td><td>{order.name}<small>{order.email||"Email not provided"}</small></td><td>{date(order.createdAt)}</td><td>{money(order.total)}</td><td><span className={`admin-badge ${order.paid?"badge-good":"badge-warn"}`}>{order.paid?"Paid":"Unpaid"}</span><small>{order.payment}</small></td><td>{order.status}</td></tr>)}
        </tbody></table></div> : <Empty>No orders have been placed yet.</Empty>}
      </section>
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><p>INVENTORY HEALTH</p><h2>Stock alerts</h2></div><Link href="/admin?view=inventory">Inventory →</Link></div>
        {lowStock.length ? <div className="admin-alert-list">{lowStock.slice(0,8).map(product=><div key={product.slug}><span className={product.stock===0?"stock-zero":"stock-low"}>{product.stock}</span><p>{product.name}<small>Alert threshold: {product.lowStockThreshold}</small></p><Link href={`/admin?view=inventory&q=${encodeURIComponent(product.name)}`}>Adjust</Link></div>)}</div> : <Empty>No low-stock products.</Empty>}
      </section>
    </div>
    <section className="admin-panel admin-top-products">
      <div className="admin-panel-heading"><div><p>PAID ORDER ITEMS</p><h2>Top-selling products</h2></div></div>
      {topProducts.length ? <div className="admin-ranking">{topProducts.map(([slug,p],index)=><div key={slug}><span className="rank-number">0{index+1}</span><p>{p.name}<small>{p.units} units · {money(p.revenue)} marked paid</small></p><span className="rank-track"><i style={{width:`${Math.round(p.units/maxUnits*100)}%`}}/></span></div>)}</div> : <Empty>No orders marked paid yet.</Empty>}
    </section>
  </>;
}

async function ProductsView(q:string) {
  const products=await db.product.findMany({where:q?{OR:[{name:{contains:q,mode:"insensitive"}},{brand:{contains:q,mode:"insensitive"}},{category:{contains:q,mode:"insensitive"}},{sku:{contains:q,mode:"insensitive"}}]}:undefined,orderBy:{createdAt:"desc"}});
  return <>
    <PageTitle eyebrow="CATALOG" title="Products" description="Manage product information, prices, merchandising and publication."/>
    <section className="admin-panel"><div className="admin-panel-heading"><div><p>PRODUCT CATALOG</p><h2>{products.length} products</h2></div><div className="admin-product-actions">{products.length>0&&<BulkDeleteProducts query={q}/>}<a href="#create-product" className="admin-primary">Add a product +</a></div></div>
      <div className="admin-product-tools"><a className="admin-secondary" href="/admin/export?entity=products">Export products CSV ↓</a></div>
      <form className="admin-search"><input name="q" defaultValue={q} placeholder="Search product, brand or SKU"/><input type="hidden" name="view" value="products"/><button>Search</button></form>
      {products.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th><SelectAllProducts/></th><th>Product</th><th>SKU / Category</th><th>Price</th><th>Stock</th><th>Flags</th><th>State</th></tr></thead><tbody>
        {products.map(product=><tr key={product.slug}><td><input className="admin-product-select" type="checkbox" name="productSlugs" value={product.slug} form="bulk-delete-products" aria-label={`Select ${product.name} for deletion`}/></td><td><strong>{product.name}</strong><small>{product.brand}</small><details className="admin-row-edit"><summary>Edit details</summary><ProductForm product={product}/></details></td><td>{product.sku||"—"}<small>{product.category}</small></td><td>{money(product.price)}{product.was&&<small>Was {money(product.was)}</small>}</td><td>{product.stock}<small>Alert at {product.lowStockThreshold}</small></td><td>{product.best&&<span className="admin-badge badge-good">Bestseller</span>} {product.isNew&&<span className="admin-badge">New</span>}</td><td><form action={updateProductStatus}><input type="hidden" name="slug" value={product.slug}/><input type="hidden" name="active" value={String(!product.active)}/><button className={`admin-status ${product.active?"status-live":"status-off"}`}>{product.active?"Published · unpublish":"Draft · publish"}</button></form></td></tr>)}
      </tbody></table></div> : <Empty>No products match this search.</Empty>}
    </section>
    <ProductCsvImport/>
    <section id="create-product" className="admin-panel"><div className="admin-panel-heading"><div><p>NEW LISTING</p><h2>Create a product</h2></div></div><ProductForm/></section>
  </>;
}

async function OrdersView(q:string) {
  const orders=await db.order.findMany({where:q?{OR:[{id:{contains:q,mode:"insensitive"}},{name:{contains:q,mode:"insensitive"}},{email:{contains:q,mode:"insensitive"}},{phone:{contains:q}}]}:undefined,orderBy:{createdAt:"desc"},take:200,include:{items:true,events:{orderBy:{createdAt:"desc"}}}});
  return <>
    <PageTitle eyebrow="FULFILMENT" title="Orders" description="Orders placed through WhatsApp appear here for confirmation and fulfillment."/>
    <section className="admin-panel"><div className="admin-panel-heading"><div><p>ORDER QUEUE</p><h2>{orders.length} recent orders</h2></div><a className="admin-secondary" href="/admin/export?entity=orders">Export CSV ↓</a></div>
      <form className="admin-search"><input name="q" defaultValue={q} placeholder="Search order, customer, email or phone"/><input type="hidden" name="view" value="orders"/><button>Search</button></form>
      {!orders.length ? <Empty>No orders found.</Empty> : <div className="admin-order-list">{orders.map(order=><details key={order.id} className="admin-order">
        <summary><span><strong>#{order.id.slice(-8).toUpperCase()}</strong><small>{order.name} · {date(order.createdAt)}</small></span><span>{money(order.total)}</span><span className={`admin-badge ${order.paid?"badge-good":"badge-warn"}`}>{order.paid?"Paid":"Awaiting payment"}</span><span>{order.status}</span></summary>
        <div className="admin-order-details"><div className="admin-order-info"><h3>Delivery details</h3><p>{order.name}<br/>{order.email||"Email not provided"}<br/>{order.phone}<br/>{[order.address,order.town,order.county].filter(Boolean).join(", ")}</p><p>{order.payment} · Reference: {order.reference||"Not recorded"}</p><p>Delivery {money(order.delivery)} · Total {money(order.total)}</p></div><div><h3>Items</h3>{order.items.map(item=><p key={item.id}>{item.qty} × {item.name} · {money(item.price*item.qty)}</p>)}</div></div>
        <form action={updateOrder} className="admin-order-update"><input type="hidden" name="id" value={order.id}/><label>Next status<select name="status" defaultValue={order.status} className="field"><option value={order.status}>{order.status} (no change)</option>{(allowed[order.status]??[]).filter(status=>status!=="Cancelled"||!order.paid).map(status=><option key={status} value={status}>{status}</option>)}</select></label><label>Internal note<input className="field" name="note" maxLength={500} placeholder="Optional order note"/></label><button className="admin-primary">Save order update</button></form>
        {order.events.length>0&&<div className="admin-timeline"><h3>Order history</h3>{order.events.map(event=><p key={event.id}><span>{event.from||"Created"} → {event.to}</span><small>{date(event.createdAt)} · {event.actor}{event.note?` · ${event.note}`:""}</small></p>)}</div>}
      </details>)}</div>}
    </section>
  </>;
}

async function InventoryView(q:string) {
  const [allProducts,products,movements]=await Promise.all([
    db.product.findMany({select:{stock:true,lowStockThreshold:true,costPrice:true}}),
    db.product.findMany({where:q?{OR:[{name:{contains:q,mode:"insensitive"}},{sku:{contains:q,mode:"insensitive"}}]}:undefined,orderBy:{stock:"asc"}}),
    db.inventoryMovement.findMany({orderBy:{createdAt:"desc"},take:30})
  ]);
  const low=allProducts.filter(p=>p.stock<=p.lowStockThreshold).length;
  const value=allProducts.reduce((sum,p)=>sum+(p.costPrice??0)*p.stock,0);
  return <>
    <PageTitle eyebrow="STOCK CONTROL" title="Inventory" description="Update stock with a reason and keep a traceable movement history."/>
    <div className="admin-stats"><Stat label="Stock keeping units" value={allProducts.length.toLocaleString()} detail="Active and draft listings"/><Stat label="Units on hand" value={allProducts.reduce((sum,p)=>sum+p.stock,0).toLocaleString()} detail={`${allProducts.filter(p=>p.stock===0).length} out of stock`}/><Stat label="Stock alerts" value={low.toLocaleString()} detail="At or below configured thresholds"/><Stat label="Stock cost value" value={money(value)} detail="Products with cost price only"/></div>
    <section className="admin-panel"><div className="admin-panel-heading"><div><p>STOCK ADJUSTMENT</p><h2>Record a movement</h2></div></div>
      <form action={adjustInventory} className="admin-inventory-form"><label>Product<select className="field" name="slug" required>{products.map(p=><option key={p.slug} value={p.slug}>{p.name} · {p.stock} available</option>)}</select></label><label>Operation<select className="field" name="mode"><option value="add">Add stock</option><option value="remove">Remove stock</option><option value="set">Set exact quantity</option></select></label><label>Quantity<input className="field" name="quantity" type="number" min="0" required/></label><label>Reason<input className="field" name="reason" maxLength={300} required placeholder="Purchase, damage, return..."/></label><button className="admin-primary">Record adjustment</button></form>
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><div><p>STOCK OVERVIEW</p><h2>Inventory levels</h2></div><a className="admin-secondary" href="/admin/export?entity=inventory">Export CSV ↓</a></div><form className="admin-search"><input name="q" defaultValue={q} placeholder="Search product or SKU"/><input type="hidden" name="view" value="inventory"/><button>Search</button></form>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>SKU</th><th>On hand</th><th>Threshold</th><th>Stock value</th></tr></thead><tbody>{products.map(p=><tr key={p.slug}><td><strong>{p.name}</strong><small>{p.category}</small></td><td>{p.sku||"—"}</td><td><span className={`admin-badge ${p.stock===0?"badge-bad":p.stock<=p.lowStockThreshold?"badge-warn":"badge-good"}`}>{p.stock}{p.stock===0?" · out":p.stock<=p.lowStockThreshold?" · low":""}</span></td><td>{p.lowStockThreshold}</td><td>{p.costPrice?money(p.costPrice*p.stock):"Not set"}</td></tr>)}</tbody></table></div>
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><div><p>AUDIT TRAIL</p><h2>Recent stock movements</h2></div></div>{movements.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Before</th><th>Change</th><th>After</th><th>Reason</th><th>When</th></tr></thead><tbody>{movements.map(m=><tr key={m.id}><td>{m.productName}</td><td>{m.previous}</td><td>{m.change>0?`+${m.change}`:m.change}</td><td>{m.next}</td><td>{m.reason}</td><td>{date(m.createdAt)}</td></tr>)}</tbody></table></div>:<Empty>No stock movements recorded.</Empty>}</section>
  </>;
}

async function CustomersView(q:string) {
  const orders=await db.order.findMany({where:q?{OR:[{name:{contains:q,mode:"insensitive"}},{email:{contains:q,mode:"insensitive"}},{phone:{contains:q}}]}:undefined,orderBy:{createdAt:"desc"},take:500});
  const customers=new Map<string,{key:string;name:string;email:string|null;phone:string;orders:number;spend:number;last:Date}>();
  for(const order of orders){const key=order.phone;const current=customers.get(key)??{key,name:order.name,email:order.email,phone:order.phone,orders:0,spend:0,last:order.createdAt};if(!current.email&&order.email)current.email=order.email;current.orders++;if(order.paid)current.spend+=order.total;if(order.createdAt>current.last)current.last=order.createdAt;customers.set(key,current);}
  const list=Array.from(customers.values()).sort((a,b)=>b.spend-a.spend);
  return <><PageTitle eyebrow="CUSTOMER RELATIONSHIPS" title="Customers" description="Customer records are derived from real order contact details."/><section className="admin-panel"><div className="admin-panel-heading"><div><p>ORDER CUSTOMERS</p><h2>{list.length} customers in the latest 500 orders</h2></div></div><form className="admin-search"><input name="q" defaultValue={q} placeholder="Search name, email or phone"/><input type="hidden" name="view" value="customers"/><button>Search</button></form>{list.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Paid spend</th><th>Most recent order</th></tr></thead><tbody>{list.map(c=><tr key={c.key}><td><strong>{c.name}</strong><small>{c.email||"Email not provided"}</small></td><td><a href={`https://wa.me/${c.phone.replace(/\D/g,"")}`}>{c.phone}</a></td><td>{c.orders}</td><td>{money(c.spend)}</td><td>{date(c.last)}</td></tr>)}</tbody></table></div>:<Empty>No customer orders found.</Empty>}</section></>;
}

async function PaymentsView() {
  const orders=await db.order.findMany({orderBy:{createdAt:"desc"},take:200,where:{OR:[{paid:true},{checkoutId:{not:null}},{payment:"WhatsApp"},{payment:"Cash on delivery"},{payment:"Bank transfer"}]}});
  return <><PageTitle eyebrow="RECONCILIATION" title="Payments" description="Orders are marked paid when confirmed by an admin or when a payment callback is received; order confirmation does not independently verify payment receipt."/><section className="admin-panel"><div className="admin-panel-heading"><div><p>PAYMENT RECORDS</p><h2>{orders.length} recent transactions and payment attempts</h2></div></div>{orders.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Reference / order</th><th>Customer</th><th>Method</th><th>Amount</th><th>Transaction ID</th><th>Status</th><th>Date</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>#{o.id.slice(-8).toUpperCase()}</td><td>{o.name}<small>{o.email||"Email not provided"}</small></td><td>{o.payment}</td><td>{money(o.total)}</td><td>{o.reference||o.checkoutId||(o.payment==="WhatsApp"?"No reference recorded":"Awaiting response")}</td><td><span className={`admin-badge ${o.paid?"badge-good":"badge-warn"}`}>{o.paid?"Paid":"Pending / unpaid"}</span></td><td>{date(o.createdAt)}</td></tr>)}</tbody></table></div>:<Empty>No payment attempts recorded.</Empty>}</section></>;
}

async function CatalogView() {
  const products=await db.product.findMany({select:{brand:true,category:true,subcategory:true},orderBy:{category:"asc"}});
  const cats=Array.from(new Set(products.map(p=>p.category))).sort();
  const brands=Array.from(new Set(products.map(p=>p.brand))).sort();
  return <><PageTitle eyebrow="PRODUCT TAXONOMY" title="Categories & brands" description="Manage the storefront taxonomy through product listings without orphaning catalog records."/><div className="admin-columns"><section className="admin-panel"><div className="admin-panel-heading"><div><p>CATEGORIES</p><h2>{cats.length} in use</h2></div></div>{cats.length?cats.map(c=><div className="admin-catalog-row" key={c}><strong>{c}</strong><span>{products.filter(p=>p.category===c).length} products</span><Link href={`/admin?view=products&q=${encodeURIComponent(c)}`}>Find products →</Link></div>):<Empty>No categories have products.</Empty>}</section><section className="admin-panel"><div className="admin-panel-heading"><div><p>BRANDS</p><h2>{brands.length} in use</h2></div></div>{brands.length?brands.map(b=><div className="admin-catalog-row" key={b}><strong>{b}</strong><span>{products.filter(p=>p.brand===b).length} products</span><Link href={`/admin?view=products&q=${encodeURIComponent(b)}`}>Find products →</Link></div>):<Empty>No brands have products.</Empty>}</section></div><p className="admin-callout">Create new category and brand values in the product editor. Existing product text is retained so catalog updates do not detach products.</p></>;
}

async function HomepageView() {
  const rows=await db.siteSetting.findMany();
  const settings=Object.fromEntries(rows.map(row=>[row.key,row.value]));
  const fields:[string,string,string][]=[
    ["announcement","Announcement bar","text"],["heroEyebrow","Hero eyebrow","text"],["heroTitle","Hero headline (use a new line for the second line)","textarea"],["heroDescription","Hero description","textarea"],
    ["heroImage","Hero image URL (HTTPS)","url"],["heroCtaText","Hero button label","text"],["heroCtaHref","Hero button destination","text"],
    ["campaignTitle","Campaign headline (use a new line for the second line)","textarea"],["campaignDescription","Campaign description","textarea"],["campaignImage","Campaign image URL (HTTPS)","url"],["campaignCtaText","Campaign button label","text"],["campaignCtaHref","Campaign button destination","text"],
    ["shopBannerActive","Enable Shop promotion (true or false)","text"],["shopBannerTitle","Shop banner headline","textarea"],["shopBannerDescription","Shop banner description","textarea"],["shopBannerImage","Shop banner image URL (HTTPS)","url"],["shopBannerCta","Shop banner button label","text"],["shopBannerHref","Shop banner destination","text"],
    ["brandStory","Brand introduction","textarea"],["brandStoryImage","Brand story image URL (HTTPS)","url"],["contactEmail","Store contact email","email"],["contactPhone","Store contact phone","text"],
    ["whatsapp","WhatsApp URL","url"],["instagram","Instagram URL","url"],["facebook","Facebook URL","url"],["tiktok","TikTok URL","url"],
    ["deliveryFee","Delivery fee (KES)","number"],["freeDeliveryThreshold","Free delivery threshold (KES)","number"]
  ];
  return <><PageTitle eyebrow="STOREFRONT CONTENT" title="Homepage management" description="Update homepage messaging, campaign imagery, social links and checkout delivery pricing."/><section className="admin-panel"><div className="admin-panel-heading"><div><p>CONTENT SETTINGS</p><h2>Storefront content</h2></div></div><form action={saveSettings} className="admin-form-grid">{fields.map(([key,label,type])=>type==="textarea"?<label key={key} className="admin-wide">{label}<textarea className="field" name={key} rows={4} defaultValue={settings[key]??""}/></label>:type==="url"&&key.endsWith("Image")?<CloudinaryImageInput key={key} name={key} label={label} image={settings[key]??""} folder="storefront"/>:<label key={key}>{label}<input className="field" name={key} type={type} min={type==="number"?"0":undefined} defaultValue={settings[key]??""}/></label>)}<div className="admin-wide"><button className="admin-primary">Save storefront settings</button></div></form></section><p className="admin-callout">Storefront copy, Cloudinary image URLs, social links and delivery pricing are saved in the database. Pricing changes are applied to new orders only.</p></>;
}

async function NewsletterView() {
  const [subscribers,activeCount,totalCount]=await Promise.all([
    db.newsletterSubscriber.findMany({orderBy:{subscribedAt:"desc"},take:500}),
    db.newsletterSubscriber.count({where:{active:true,consent:true}}),
    db.newsletterSubscriber.count()
  ]);
  return <><PageTitle eyebrow="AUDIENCE" title="Newsletter" description="Subscribers who opted in to receive GlamifyBeauty updates."/><div className="admin-stats"><Stat label="Active subscribers" value={activeCount.toLocaleString()} detail="Consented and subscribed"/><Stat label="All records" value={totalCount.toLocaleString()} detail="Latest 500 shown below"/></div><section className="admin-panel"><div className="admin-panel-heading"><div><p>SUBSCRIBER LIST</p><h2>Consent records</h2></div><a className="admin-secondary" href="/admin/export?entity=newsletter">Export CSV ↓</a></div>{subscribers.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Email</th><th>Consent</th><th>Status</th><th>Subscribed</th><th>Action</th></tr></thead><tbody>{subscribers.map(s=><tr key={s.id}><td>{s.email}</td><td>{s.consent?"Opted in":"No consent"}</td><td>{s.active?"Subscribed":"Unsubscribed"}</td><td>{date(s.subscribedAt)}</td><td><form action={setSubscriberStatus}><input type="hidden" name="id" value={s.id}/><input type="hidden" name="active" value={String(!s.active)}/><button className="admin-status">{s.active?"Unsubscribe":"Reactivate"}</button></form></td></tr>)}</tbody></table></div>:<Empty>No subscribers yet.</Empty>}</section></>;
}

async function ReportsView() {
  const [paid,orders,statuses,methods,items]=await Promise.all([
    db.order.findMany({where:{paid:true,status:{not:"Cancelled"}},select:{createdAt:true,total:true}}),
    db.order.count(),
    db.order.groupBy({by:["status"],_count:{_all:true}}),
    db.order.groupBy({by:["payment"],_count:{_all:true}}),
    db.orderItem.findMany({where:{order:{paid:true,status:{not:"Cancelled"}}},select:{slug:true,name:true,price:true,qty:true}})
  ]);
  const revenue=paid.reduce((sum,o)=>sum+o.total,0);
  const aov=paid.length?Math.round(revenue/paid.length):0;
  const productTotals=new Map<string,{name:string;units:number;revenue:number}>();
  for(const item of items){const p=productTotals.get(item.slug)??{name:item.name,units:0,revenue:0};p.units+=item.qty;p.revenue+=item.price*item.qty;productTotals.set(item.slug,p);}
  const top=Array.from(productTotals.values()).sort((a,b)=>b.units-a.units).slice(0,10);
  return <><PageTitle eyebrow="BUSINESS INTELLIGENCE" title="Reports & analytics" description="These totals include orders marked paid by admin confirmation or payment callbacks; confirmation alone does not verify payment receipt."/><div className="admin-stats"><Stat label="Value marked paid" value={money(revenue)} detail={`${paid.length} orders marked paid`}/><Stat label="Average marked-paid order" value={money(aov)} detail="Marked-paid value ÷ marked-paid orders"/><Stat label="All-time orders" value={orders.toLocaleString()} detail="All recorded order states"/><Stat label="Products sold" value={items.reduce((sum,i)=>sum+i.qty,0).toLocaleString()} detail="Units from orders marked paid"/></div><div className="admin-columns"><section className="admin-panel"><div className="admin-panel-heading"><div><p>FULFILMENT</p><h2>Orders by status</h2></div></div>{statuses.map(s=><div className="admin-report-row" key={s.status}><span>{s.status}</span><strong>{s._count._all}</strong></div>)}</section><section className="admin-panel"><div className="admin-panel-heading"><div><p>PAYMENT METHODS</p><h2>Order distribution</h2></div></div>{methods.map(m=><div className="admin-report-row" key={m.payment}><span>{m.payment}</span><strong>{m._count._all}</strong></div>)}</section></div><section className="admin-panel"><div className="admin-panel-heading"><div><p>ORDERS MARKED PAID</p><h2>Top products by units sold</h2></div></div>{top.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Units</th><th>Order value</th></tr></thead><tbody>{top.map(p=><tr key={p.name}><td>{p.name}</td><td>{p.units}</td><td>{money(p.revenue)}</td></tr>)}</tbody></table></div>:<Empty>No paid product orders yet.</Empty>}</section></>;
}

async function ActivityView() {
  const logs=await db.activityLog.findMany({orderBy:{createdAt:"desc"},take:200});
  return <><PageTitle eyebrow="ACCOUNTABILITY" title="Activity log" description="Administrative changes recorded by the current administrator session."/><section className="admin-panel"><div className="admin-panel-heading"><div><p>AUDIT TRAIL</p><h2>Recent activity</h2></div></div>{logs.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Administrator</th><th>Action</th><th>Module</th><th>Record</th><th>Details</th><th>Date</th></tr></thead><tbody>{logs.map(log=><tr key={log.id}><td>{log.actor}</td><td>{log.action}</td><td>{log.module}</td><td>{log.recordId||"—"}</td><td>{log.details||"—"}</td><td>{date(log.createdAt)}</td></tr>)}</tbody></table></div>:<Empty>No activity has been logged yet.</Empty>}</section></>;
}

async function LegalPoliciesView(q:string) {
  await db.$transaction(async tx=>{
    for(const draft of legalDrafts){
      const exists=await tx.legalDocument.findUnique({where:{slug:draft.slug}});
      if(!exists) await tx.legalDocument.create({data:{slug:draft.slug,title:draft.title,content:draft.content,status:"published",version:1,publishedAt:new Date()}});
    }
  });
  const documents=await db.legalDocument.findMany({where:q?{OR:[{title:{contains:q,mode:"insensitive"}},{slug:{contains:q,mode:"insensitive"}}]}:{},orderBy:{title:"asc"}});
  const consents=await db.cookieConsent.findMany({orderBy:{createdAt:"desc"},take:50});
  const selected=documents.find(document=>document.slug===q)||documents[0];
  const revisions=selected?await db.legalDocumentRevision.findMany({where:{documentId:selected.id},orderBy:{createdAt:"desc"},take:20}):[];
  return <><PageTitle eyebrow="COMPLIANCE" title="Legal & Policies" description="Draft, publish and version the customer-facing legal documents."/><form className="admin-search" action="/admin"><input name="q" defaultValue={q} placeholder="Search policy title or slug"/><input type="hidden" name="view" value="legal"/><button>Search</button></form><div className="legal-admin-layout"><aside className="admin-panel legal-admin-list"><div className="admin-panel-heading"><div><p>DOCUMENTS</p><h2>{documents.length} policies</h2></div></div>{documents.map(document=><a className={selected?.id===document.id?"is-active":""} key={document.id} href={`/admin?view=legal&q=${encodeURIComponent(document.title)}`}><span><strong>{document.title}</strong><small>Version {document.version} · {document.status}</small></span><b>→</b></a>)}</aside><section className="admin-panel legal-admin-editor">{selected?<><div className="admin-panel-heading"><div><p>POLICY EDITOR</p><h2>{selected.title}</h2></div><a className="admin-secondary" href={`/${selected.slug}`} target="_blank">Preview policy</a></div><form action={savePolicy}><input type="hidden" name="slug" value={selected.slug}/><label>Policy title<input className="field" name="title" defaultValue={selected.title} required/></label><label>Status<select className="field" name="status" defaultValue={selected.status==="published"?"published":"draft"}><option value="draft">Save draft / unpublished</option><option value="published">Published</option></select></label><PolicyEditor defaultValue={selected.content}/><div className="legal-admin-actions"><button className="admin-primary">Save policy</button><small>Last modified {date(selected.updatedAt)} · Review with a qualified Kenyan legal professional before publication.</small></div></form>{revisions.length>0&&<div className="policy-revisions"><h3>Version history</h3>{revisions.map(revision=><div key={revision.id}><span><strong>Version {revision.version}</strong><small>{revision.editedBy} · {date(revision.createdAt)}</small></span><form action={restorePolicyRevision}><input type="hidden" name="revisionId" value={revision.id}/><button className="admin-secondary">Restore</button></form></div>)}</div>}</>:<Empty>Select a policy to edit.</Empty>}</section></div><section className="admin-panel"><div className="admin-panel-heading"><div><p>CONSENT RECORDS</p><h2>Recent cookie choices</h2></div></div>{consents.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Identifier</th><th>Essential</th><th>Analytics</th><th>Functional</th><th>Marketing</th><th>Version</th><th>Date</th></tr></thead><tbody>{consents.map(consent=><tr key={consent.id}><td><small>{consent.consentIdentifier.slice(0,12)}…</small></td><td>On</td><td>{consent.analytics?"On":"Off"}</td><td>{consent.functional?"On":"Off"}</td><td>{consent.marketing?"On":"Off"}</td><td>{consent.consentVersion}</td><td>{date(consent.createdAt)}</td></tr>)}</tbody></table></div>:<Empty>No consent choices have been recorded.</Empty>}</section></>;
}

const views:Record<string,string>={overview:"Dashboard",orders:"Orders",products:"Products",inventory:"Inventory",customers:"Customers",payments:"Payments",catalog:"Categories & brands",homepage:"Homepage management",newsletter:"Newsletter",legal:"Legal & Policies",reports:"Reports & analytics",activity:"Activity log"};
type SearchParams={view?:string;q?:string;login?:string};
export default async function Admin({searchParams}:{searchParams:Promise<SearchParams>}) {
  const {view="overview",q="",login:loginState}=await searchParams;
  if(!(await isAdmin())) return <div className="admin-login-page"><form action={login} className="admin-login-card"><span className="admin-brand-mark">G</span><p>GLAMIFYBEAUTY ADMIN</p><h1>Welcome back.</h1><label>Administrator password<input className="field" type="password" name="password" autoComplete="current-password" required/></label>{loginState==="failed"&&<p className="admin-login-error">Unable to sign in with those credentials.</p>}<button className="admin-primary">Sign in to dashboard</button></form></div>;
  const viewComponent:Record<string,()=>Promise<React.ReactNode>>={
    overview:()=>Dashboard(),orders:()=>OrdersView(q),products:()=>ProductsView(q),inventory:()=>InventoryView(q),
    customers:()=>CustomersView(q),payments:()=>PaymentsView(),catalog:()=>CatalogView(),homepage:()=>HomepageView(),
    newsletter:()=>NewsletterView(),legal:()=>LegalPoliciesView(q),reports:()=>ReportsView(),activity:()=>ActivityView()
  };
  const content=await (viewComponent[view]??viewComponent.overview)();
  return <div className="admin-frame"><AdminNavigation/><div className="admin-workspace"><header className="admin-topbar"><div><span>GlamifyBeauty</span><b>/</b><strong>{views[view]??"Dashboard"}</strong></div><span>Store administration</span></header><main className="admin-main">{content}</main><footer className="admin-footer">GlamifyBeauty Administration <span>Store currency · KES</span></footer></div></div>;
}
