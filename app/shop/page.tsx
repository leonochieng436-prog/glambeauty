import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
import { Grid } from "@/components/ui";
import { categories } from "@/lib/products";
export const metadata = { title:"Shop" };
export default async function Shop({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}) {
  const {q="",category="",sort="",max=""} = await searchParams;
  const products = await db.product.findMany({where:{active:true}});
  const list = products
    .filter(p => p.name.toLowerCase().includes(q.toLowerCase()) && (!category || p.category===category) && (!max || p.price<=Number(max)))
    .sort((a,b) => sort==="low" ? a.price-b.price : sort==="high" ? b.price-a.price : sort==="new" ? +!!b.isNew - +!!a.isNew : sort==="best" ? +!!b.best - +!!a.best : 0);
  return <div className="wrap"><h1 className="my-6 font-display text-4xl">Shop</h1>
    <form key={`${q}${category}${sort}${max}`} className="mb-8 grid gap-2 md:grid-cols-5">
      <input className="field" name="q" defaultValue={q} placeholder="Search products" aria-label="Search"/>
      <select className="field" name="category" defaultValue={category} aria-label="Category"><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select>
      <input className="field" name="max" type="number" min="0" defaultValue={max} placeholder="Max price (KES)" aria-label="Maximum price"/>
      <select className="field" name="sort" defaultValue={sort} aria-label="Sort"><option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="new">Newest</option><option value="best">Best selling</option></select>
      <button className="btn">Apply filters</button>
    </form>
    {list.length ? <Grid list={list}/> : <p>No products match. Try another search or category.</p>}
  </div>;
}
