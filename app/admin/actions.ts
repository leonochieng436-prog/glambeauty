"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { isAdmin, signIn } from "@/lib/auth";
export async function login(f:FormData) { await signIn(String(f.get("password"))); revalidatePath("/admin"); }
export async function saveProduct(f:FormData) {
  if (!(await isAdmin())) throw new Error("Unauthorised");
  const s = (k:string) => String(f.get(k) ?? "").trim();
  const n = (k:string) => Math.max(0,Math.round(Number(s(k))||0));
  const slug = s("slug") || s("name").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const data = {name:s("name"),brand:s("brand"),category:s("category"),about:s("about"),use:s("use"),price:n("price"),was:n("was")||null,stock:n("stock"),
    image:s("image").startsWith("https://")?s("image"):null,isNew:f.has("isNew"),best:f.has("best"),active:f.has("active")};
  if (!slug || !data.name || !data.price) return;
  await db.product.upsert({where:{slug},update:data,create:{slug,...data}});
  revalidatePath("/admin");
}
export async function updateOrder(f:FormData) {
  if (!(await isAdmin())) throw new Error("Unauthorised");
  const id = String(f.get("id")), status = String(f.get("status"));
  if (!["Pending","Confirmed","Processing","Shipped","Delivered","Cancelled"].includes(status)) return;
  await db.$transaction(async tx => {
    const o = await tx.order.findUniqueOrThrow({where:{id},include:{items:true}});
    if (o.status==="Cancelled") return;
    if (status==="Cancelled") for (const i of o.items) await tx.product.updateMany({where:{slug:i.slug},data:{stock:{increment:i.qty}}});
    await tx.order.update({where:{id},data:{status,paid:f.has("paid"),reference:String(f.get("reference")??"")||null}});
  });
  revalidatePath("/admin");
}
