"use server";
import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { isAdmin, signIn, signOut } from "@/lib/auth";

const requireAdmin = async () => {
  if (!(await isAdmin())) throw new Error("Unauthorised");
};
const text = (form:FormData,key:string,max=500) => String(form.get(key) ?? "").trim().slice(0,max);
const integer = (form:FormData,key:string,min=0) => {
  const raw = text(form,key,30);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value<min) throw new Error(`Invalid ${key}.`);
  return value;
};
const audit = (tx:Prisma.TransactionClient, action:string, module:string, recordId:string, details:string) =>
  tx.activityLog.create({data:{actor:"Admin",action,module,recordId,details}});
function productGalleryImages(form:FormData, primaryImage:string) {
  let parsed:unknown;
  try {
    parsed=JSON.parse(text(form,"galleryImages",16000) || "[]");
  } catch {
    throw new Error("Product gallery images are invalid.");
  }
  if (!Array.isArray(parsed) || parsed.some(image => typeof image !== "string")) {
    throw new Error("Product gallery images are invalid.");
  }
  const images=Array.from(new Set(parsed.map(image => image.trim()).filter(Boolean))).filter(image => image!==primaryImage);
  if (images.length>8) throw new Error("A product can have up to 8 additional gallery images.");
  for (const image of images) {
    let url:URL;
    try { url=new URL(image); } catch { throw new Error("Gallery images must use valid HTTPS image URLs."); }
    if (url.protocol!=="https:"||!(url.hostname==="images.unsplash.com"||url.hostname.endsWith(".cloudinary.com"))) {
      throw new Error("Gallery images must come from Unsplash or Cloudinary over HTTPS.");
    }
  }
  return images;
}

export async function login(form:FormData) {
  const valid = await signIn(text(form,"password",256));
  if (!valid) redirect("/admin?login=failed");
  redirect("/admin");
}
export async function logout() {
  await signOut();
  redirect("/admin");
}

export async function saveProduct(form:FormData) {
  await requireAdmin();
  const name = text(form,"name",160);
  const slugInput = text(form,"slug",180);
  const slug = slugInput || name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const subcategory = text(form,"subcategory",80) || null;
  const image = text(form,"image",1000);
  const galleryImages = productGalleryImages(form,image);
  if (!name || !slug) throw new Error("Product name and slug are required.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Slug may contain lowercase letters, numbers and single hyphens only.");
  if (!text(form,"brand",100) || !text(form,"category",80)) throw new Error("Product brand and category are required.");
  if(image && image.startsWith("/api/product-images/")) {
    if(!new RegExp(`^/api/product-images/${slug}(?:\\?v=[a-z0-9]+)?$`).test(image)) throw new Error("Uploaded image must belong to this product.");
    if(!(await db.productImage.findUnique({where:{productSlug:slug},select:{productSlug:true}}))) throw new Error("Uploaded product image was not found.");
  } else if(image) {
    let url:URL;
    try { url=new URL(image); } catch { throw new Error("Enter a valid product image URL."); }
    if(url.protocol!=="https:"||!(url.hostname==="images.unsplash.com"||url.hostname.endsWith(".cloudinary.com"))) throw new Error("Product images must come from Unsplash or Cloudinary over HTTPS.");
  }
  const data = {
    name,
    brand:text(form,"brand",100),
    category:text(form,"category",80),
    subcategory,
    about:text(form,"about",2000),
    use:text(form,"use",2000),
    ingredients:text(form,"ingredients",8000)||null,
    size:text(form,"size",120)||null,
    specifications:text(form,"specifications",5000)||null,
    galleryImages,
    price:integer(form,"price",1),
    was:text(form,"was") ? integer(form,"was",1) : null,
    costPrice:text(form,"costPrice") ? integer(form,"costPrice") : null,
    stock:integer(form,"stock"),
    lowStockThreshold:integer(form,"lowStockThreshold"),
    sku:text(form,"sku",80) || null,
    image:image || null,
    isNew:form.has("isNew"),
    best:form.has("best"),
    active:form.has("active")
  };
  if (data.was!==null && data.was<=data.price) throw new Error("Previous price must be greater than the selling price.");
  await db.$transaction(async tx => {
    const previous=await tx.product.findUnique({where:{slug}});
    const product=await tx.product.upsert({where:{slug},update:data,create:{slug,...data}});
    if(!image.startsWith("/api/product-images/")) {
      await tx.productImage.deleteMany({where:{productSlug:slug}});
    }
    if ((!previous&&product.stock>0)||(previous&&previous.stock!==product.stock)) {
      await tx.inventoryMovement.create({data:{
        productSlug:slug,productName:product.name,previous:previous?.stock??0,
        change:product.stock-(previous?.stock??0),next:product.stock,
        reason:previous?"Product editor stock adjustment":"Initial stock",actor:"Admin"
      }});
    }
    await audit(tx,"saved","Product",slug,`Saved product ${name}`);
  },{isolationLevel:"Serializable"});
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/product/${slug}`);
}

export async function savePolicy(form:FormData){
  await requireAdmin();
  const slug=text(form,"slug",100);
  const title=text(form,"title",180);
  const content=text(form,"content",100000);
  const status=text(form,"status",20);
  if(!slug||!title||!content) throw new Error("Policy title and content are required.");
  if(!["draft","published","unpublished"].includes(status)) throw new Error("Invalid policy status.");
  await db.$transaction(async tx=>{
    const current=await tx.legalDocument.findUnique({where:{slug}});
    if(!current) throw new Error("Policy not found.");
    await tx.legalDocumentRevision.create({data:{documentId:current.id,version:current.version,title:current.title,content:current.content,editedBy:"Administrator"}});
    await tx.legalDocument.update({where:{slug},data:{title,content,status,version:{increment:1},publishedAt:status==="published"?new Date():current.publishedAt}});
    await audit(tx,status==="published"? "published":"saved","Legal policy",slug,`${title} ${status==="published"?"published":"saved as draft"}`);
  });
  revalidatePath("/admin");
  revalidatePath(`/${slug}`);
}

export async function restorePolicyRevision(form:FormData){
  await requireAdmin();
  const revisionId=text(form,"revisionId",100);
  if(!revisionId) throw new Error("Revision is required.");
  await db.$transaction(async tx=>{
    const revision=await tx.legalDocumentRevision.findUnique({where:{id:revisionId}});
    if(!revision) throw new Error("Revision not found.");
    const current=await tx.legalDocument.findUnique({where:{id:revision.documentId}});
    if(!current) throw new Error("Policy not found.");
    await tx.legalDocumentRevision.create({data:{documentId:current.id,version:current.version,title:current.title,content:current.content,editedBy:"Administrator"}});
    await tx.legalDocument.update({where:{id:current.id},data:{title:revision.title,content:revision.content,version:{increment:1}}});
    await audit(tx,"restored","Legal policy",current.slug,`Restored policy version ${revision.version}`);
  });
  revalidatePath("/admin");
}

export async function updateProductStatus(form:FormData) {
  await requireAdmin();
  const slug = text(form,"slug",180);
  const active = form.get("active")==="true";
  if (!slug) throw new Error("Product is required.");
  await db.$transaction(async tx => {
    const product = await tx.product.update({where:{slug},data:{active}});
    await audit(tx,active?"published":"unpublished","Product",slug,`${product.name} ${active?"published":"unpublished"}`);
  });
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
}

export async function deleteProducts(form:FormData) {
  await requireAdmin();
  const submittedSlugs=form.getAll("productSlugs");
  if(submittedSlugs.length===0||submittedSlugs.length>500) throw new Error("Select between 1 and 500 products to delete.");
  const slugs=submittedSlugs.filter((value):value is string=>typeof value==="string");
  if(slugs.length!==submittedSlugs.length||slugs.some(slug=>!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>180)) {
    throw new Error("The selected products are invalid. Refresh the product list and try again.");
  }
  const uniqueSlugs=Array.from(new Set(slugs));
  const deleted=await db.$transaction(async tx=>{
    const products=await tx.product.findMany({where:{slug:{in:uniqueSlugs}},select:{slug:true,name:true}});
    if(products.length!==uniqueSlugs.length) throw new Error("One or more selected products could not be found. Refresh the product list and try again.");
    const result=await tx.product.deleteMany({where:{slug:{in:uniqueSlugs}}});
    if(result.count!==products.length) throw new Error("The product list changed during deletion. Refresh the product list and try again.");
    await tx.activityLog.createMany({data:products.map(product=>({
      actor:"Admin",action:"deleted",module:"Product",recordId:product.slug,details:`Deleted product ${product.name}`
    }))});
    return products;
  });
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
  for(const product of deleted) revalidatePath(`/product/${product.slug}`);

  const params=new URLSearchParams({view:"products"});
  const query=String(form.get("q")??"").trim();
  if(query) params.set("q",query);
  redirect(`/admin?${params.toString()}`);
}

export async function adjustInventory(form:FormData) {
  await requireAdmin();
  const slug = text(form,"slug",180);
  const mode = text(form,"mode",12);
  const quantity = integer(form,"quantity",mode==="set"?0:1);
  const reason = text(form,"reason",300);
  if (!slug || !reason || !["add","remove","set"].includes(mode)) throw new Error("Choose a product, adjustment type and reason.");
  await db.$transaction(async tx => {
    const product = await tx.product.findUniqueOrThrow({where:{slug}});
    const next = mode==="set" ? quantity : mode==="add" ? product.stock+quantity : product.stock-quantity;
    if (next<0) throw new Error("Stock cannot be reduced below zero.");
    await tx.product.update({where:{slug},data:{stock:next}});
    await tx.inventoryMovement.create({data:{
      productSlug:slug,productName:product.name,previous:product.stock,
      change:next-product.stock,next,reason,actor:"Admin"
    }});
    await audit(tx,"adjusted","Inventory",slug,`${product.name}: ${product.stock} → ${next}; ${reason}`);
  },{isolationLevel:"Serializable"});
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
}

export async function setSubscriberStatus(form:FormData) {
  await requireAdmin();
  const id=text(form,"id",100);
  const active=form.get("active")==="true";
  if(!id) throw new Error("Subscriber record is required.");
  await db.$transaction(async tx=>{
    const subscriber=await tx.newsletterSubscriber.findUniqueOrThrow({where:{id}});
    if(active&&!subscriber.consent) throw new Error("A subscriber without recorded consent cannot be reactivated.");
    await tx.newsletterSubscriber.update({where:{id},data:{active,unsubscribedAt:active?null:new Date()}});
    await audit(tx,active?"reactivated":"unsubscribed","Newsletter",id,subscriber.email);
  });
  revalidatePath("/admin");
}

const transitions:Record<string,string[]> = {
  Placed:["Confirmed","Cancelled"],
  Pending:["Confirmed","Cancelled"],
  Confirmed:["Processing","Cancelled"],
  Processing:["Shipped","Cancelled"],
  Shipped:["Delivered"],
  Delivered:[],
  Cancelled:[]
};
export async function updateOrder(form:FormData) {
  await requireAdmin();
  const id = text(form,"id",100);
  const status = text(form,"status",30);
  const note = text(form,"note",500);
  if (!id || !Object.hasOwn(transitions,status)) throw new Error("Invalid order update.");
  await db.$transaction(async tx => {
    const order = await tx.order.findUniqueOrThrow({where:{id},include:{items:true}});
    if (order.status===status) return;
    if (!transitions[order.status]?.includes(status)) throw new Error(`Order cannot move from ${order.status} to ${status}.`);
    if (status==="Cancelled" && order.paid && order.reference) throw new Error("Orders with a recorded payment reference cannot be cancelled until a verified refund workflow is available.");
    if (status==="Cancelled") {
      for (const item of order.items) {
        const product = await tx.product.findUnique({where:{slug:item.slug}});
        if(!product) {
          await audit(tx,"restock skipped","Inventory",item.slug,`Product missing while cancelling order ${order.id}`);
          continue;
        }
        const updated = await tx.product.update({where:{slug:item.slug},data:{stock:{increment:item.qty}}});
        await tx.inventoryMovement.create({data:{
          productSlug:item.slug,productName:item.name,previous:product.stock,change:item.qty,next:updated.stock,
          reason:`Restock for cancelled order ${order.id}`,actor:"Admin"
        }});
      }
    }
    const markedPaidOnConfirmation=status==="Confirmed"&&!order.paid;
    await tx.order.update({where:{id},data:{status,...(status==="Confirmed"?{paid:true}:{})}});
    const eventNote=[note,markedPaidOnConfirmation?"Payment marked paid automatically on order confirmation":null].filter(Boolean).join("; ")||null;
    await tx.orderEvent.create({data:{orderId:id,from:order.status,to:status,note:eventNote,actor:"Admin"}});
    await audit(tx,"status changed","Order",id,`${order.status} → ${status}${markedPaidOnConfirmation?"; payment marked paid on confirmation":""}${note?`; ${note}`:""}`);
  },{isolationLevel:"Serializable"});
  revalidatePath("/admin");
  revalidatePath(`/order/${id}`);
}

const editableSettings = new Set([
  "announcement","heroEyebrow","heroTitle","heroDescription","heroImage","heroCtaText","heroCtaHref",
  "campaignTitle","campaignDescription","campaignImage","campaignCtaText","campaignCtaHref",
  "shopBannerActive","shopBannerTitle","shopBannerDescription","shopBannerImage","shopBannerCta","shopBannerHref",
  "brandStory","brandStoryImage","contactEmail","contactPhone",
  "whatsapp","instagram","facebook","tiktok","deliveryFee","freeDeliveryThreshold"
]);
export async function saveSettings(form:FormData) {
  await requireAdmin();
  const data = Array.from(editableSettings).filter(key=>form.has(key)).map(key=>{
    const setting=String(form.get(key)??"").trim().slice(0,2000);
    if ((key.endsWith("Image")||["whatsapp","instagram","facebook","tiktok"].includes(key)) && setting) {
      let url:URL;
      try { url=new URL(setting); } catch { throw new Error(`${key} must be a valid HTTPS URL.`); }
      if(url.protocol!=="https:") throw new Error(`${key} must use HTTPS.`);
      if(key.endsWith("Image")&&!(url.hostname==="images.unsplash.com"||url.hostname.endsWith(".cloudinary.com"))) throw new Error(`${key} must use an Unsplash or Cloudinary image URL.`);
    }
    if (key==="heroCtaHref" && setting && (!setting.startsWith("/") || setting.startsWith("//"))) throw new Error("Hero CTA destination must be a site path.");
    if (key==="campaignCtaHref" && setting && (!setting.startsWith("/") || setting.startsWith("//"))) throw new Error("Campaign CTA destination must be a site path.");
    if (key==="shopBannerHref" && setting && (!setting.startsWith("/") || setting.startsWith("//"))) throw new Error("Shop banner destination must be a site path.");
    if (key==="shopBannerActive" && setting && !["true","false"].includes(setting.toLowerCase())) throw new Error("Shop banner active setting must be true or false.");
    if (key==="contactEmail" && setting && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(setting)) throw new Error("Enter a valid contact email.");
    if (["deliveryFee","freeDeliveryThreshold"].includes(key) && setting && !/^\d+$/.test(setting)) throw new Error(`${key} must be a non-negative whole number.`);
    return {key,value:setting};
  });
  if (!data.length) throw new Error("No recognized settings were submitted.");
  await db.$transaction(async tx=>{
    for (const setting of data) await tx.siteSetting.upsert({where:{key:setting.key},create:setting,update:{value:setting.value}});
    await audit(tx,"updated","Settings","storefront",`Updated ${data.length} storefront settings`);
  });
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
}

export async function subscribe(form:FormData) {
  const email = text(form,"email",254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !form.has("consent")) throw new Error("Enter a valid email address and confirm consent.");
  const unsubscribeToken=randomBytes(32).toString("hex");
  const unsubscribeTokenHash=createHash("sha256").update(unsubscribeToken).digest("hex");
  await db.$transaction(async tx=>{
    await tx.newsletterSubscriber.upsert({
      where:{email},
      create:{email,consent:true,unsubscribeTokenHash},
      update:{consent:true,active:true,subscribedAt:new Date(),unsubscribedAt:null,unsubscribeTokenHash}
    });
    await tx.activityLog.create({data:{actor:"Storefront visitor",action:"subscribed","module":"Newsletter",details:"Newsletter consent recorded"}});
  });
  revalidatePath("/admin");
  redirect(`/?newsletter=subscribed&unsubscribe=${unsubscribeToken}#newsletter`);
}

export async function unsubscribe(form:FormData) {
  const token=text(form,"token",128);
  if(!/^[a-f0-9]{64}$/.test(token)) throw new Error("Invalid unsubscribe token.");
  const unsubscribeTokenHash=createHash("sha256").update(token).digest("hex");
  await db.$transaction(async tx=>{
    const subscriber=await tx.newsletterSubscriber.findUnique({where:{unsubscribeTokenHash}});
    if(!subscriber) throw new Error("This unsubscribe link is not valid.");
    if(subscriber.active) await tx.newsletterSubscriber.update({where:{id:subscriber.id},data:{active:false,unsubscribedAt:new Date()}});
    await tx.activityLog.create({data:{actor:"Subscriber",action:"unsubscribed","module":"Newsletter",details:"Subscriber preference updated"}});
  });
  revalidatePath("/admin");
  redirect("/?newsletter=unsubscribed#newsletter");
}
