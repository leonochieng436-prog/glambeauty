import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const csv = (value:string|number|boolean|null|Date) => {
  const raw=value instanceof Date?value.toISOString():String(value??"");
  return `"${(/^[=+\-@]/.test(raw)?"'":"")+raw.replace(/"/g,'""')}"`;
};

export async function GET(request:Request) {
  if(!(await isAdmin())) return new Response("Unauthorized",{status:401});
  const entity=new URL(request.url).searchParams.get("entity");
  let rows:string[];
  let filename:string;
  if(entity==="newsletter") {
    const subscribers=await db.newsletterSubscriber.findMany({orderBy:{subscribedAt:"desc"},where:{active:true,consent:true}});
    rows=["Email,Subscribed at",...subscribers.map(s=>`${csv(s.email)},${csv(s.subscribedAt)}`)];
    filename="glamify-newsletter-subscribers.csv";
  } else if(entity==="orders") {
    const orders=await db.order.findMany({orderBy:{createdAt:"desc"}});
    rows=["Order,Customer,Email,Phone,Date,Payment method,Paid,Status,Delivery fee,Total",...orders.map(o=>[
      o.id,o.name,o.email,o.phone,o.createdAt,o.payment,o.paid,o.status,o.delivery,o.total
    ].map(csv).join(","))];
    filename="glamify-orders.csv";
  } else if(entity==="inventory") {
    const products=await db.product.findMany({orderBy:{name:"asc"}});
    rows=["SKU,Product,Category,Brand,Stock,Low-stock threshold,Cost price,Stock value",...products.map(p=>[
      p.sku,p.name,p.category,p.brand,p.stock,p.lowStockThreshold,p.costPrice,p.costPrice===null?null:p.costPrice*p.stock
    ].map(csv).join(","))];
    filename="glamify-inventory.csv";
  } else if(entity==="product-template") {
    rows=["slug,sku,name,brand,category,subcategory,price,was,costPrice,stock,lowStockThreshold,image,about,use,ingredients,size,specifications,galleryImages,isNew,best,active"];
    filename="glamify-products-template.csv";
  } else if(entity==="products") {
    const products=await db.product.findMany({orderBy:{name:"asc"}});
    rows=[
      "slug,sku,name,brand,category,subcategory,price,was,costPrice,stock,lowStockThreshold,image,about,use,ingredients,size,specifications,galleryImages,isNew,best,active",
      ...products.map(p=>[
        p.slug,p.sku,p.name,p.brand,p.category,p.subcategory,p.price,p.was,p.costPrice,p.stock,p.lowStockThreshold,
        p.image,p.about,p.use,p.ingredients,p.size,p.specifications,JSON.stringify(p.galleryImages),p.isNew,p.best,p.active
      ].map(csv).join(","))
    ];
    filename="glamify-products.csv";
  } else return new Response("Unsupported export",{status:400});
  return new Response(rows.join("\r\n"),{
    headers:{
      "Content-Type":"text/csv; charset=utf-8",
      "Content-Disposition":`attachment; filename=${filename}`,
      "Cache-Control":"no-store"
    }
  });
}
