import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { AddButton, Grid, Swatch } from "@/components/ui";
import { kes } from "@/lib/products";
type Props = { params: Promise<{slug:string}> };
const find = async (params:Props["params"]) => { const {slug} = await params; return db.product.findFirst({where:{slug,active:true}}); };
export async function generateMetadata({params}:Props) { const p = await find(params); return {title:p?.name, description:p?.about}; }
export default async function Page({params}:Props) {
  const p = await find(params); if (!p) notFound();
  const related = await db.product.findMany({where:{active:true,category:p.category,slug:{not:p.slug}},take:3});
  return <div className="wrap"><div className="grid gap-8 md:grid-cols-2"><Swatch p={p}/>
    <div className="space-y-4"><h1 className="font-display text-4xl">{p.name}</h1><p>{p.brand}</p><p className="text-2xl">{kes(p.price)}</p>
      <p>{p.about}</p><h2 className="font-semibold">How to use</h2><p>{p.use}</p><p className="text-sm">{p.stock} in stock</p><AddButton p={p}/></div></div>
    <h2 className="mb-6 mt-16 font-display text-3xl">You may also like</h2><Grid list={related}/></div>;
}
