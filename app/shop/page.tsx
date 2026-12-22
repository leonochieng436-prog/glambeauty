import { db, safeDatabaseQuery } from "@/lib/db";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Grid } from "@/components/ui";
import { ShopFilters } from "@/components/shop-filters";
import { kes } from "@/lib/products";

type SearchParams=Promise<Record<string,string|string[]|undefined>>;
const text=(value:string|string[]|undefined) => Array.isArray(value)?value[0]??"":value??"";
const number=(value:string|string[]|undefined) => {
  const raw=text(value);
  if(!raw.trim()) return null;
  const n=Number(raw);
  return Number.isFinite(n)&&n>=0?n:null;
};
const categoryName=(value:string) => value==="Accessories"?"Beauty Accessories":value;
const collectionLabels:Record<string,string>={best:"Best sellers",new:"New arrivals",sale:"On sale",featured:"Featured"};

export async function generateMetadata({searchParams}:{searchParams:SearchParams}):Promise<Metadata> {
  const params=await searchParams;
  const category=text(params.category).trim();
  const subcategory=text(params.subcategory).trim();
  const query=text(params.q).trim();
  const title=category?`${categoryName(category)} Products`:query?`Search: ${query}`:"Shop";
  const canonical = category ? `/shop?category=${encodeURIComponent(category)}` : "/shop";
  return {
    title,
    description:category
      ? `Shop premium ${categoryName(category).toLowerCase()} products from GlamifyBeauty in Kenya.`
      : "Discover skincare, makeup, haircare, body care, fragrances and beauty accessories.",
    alternates:{canonical}
  };
}

export default async function Shop({searchParams}:{searchParams:SearchParams}) {
  const params=await searchParams;
  const q=text(params.q).trim();
  const category=text(params.category).trim();
  const subcategory=text(params.subcategory).trim();
  const brand=text(params.brand).trim();
  const availability=text(params.availability).trim();
  const collection=text(params.collection).trim();
  const sort=text(params.sort).trim();
  const min=number(params.min);
  const max=number(params.max);
  const requestedPage=Number(text(params.page)||"1");
  const page=Number.isSafeInteger(requestedPage)&&requestedPage>0?requestedPage:1;

  const [products,settingRows]=await Promise.all([
    safeDatabaseQuery(() => db.product.findMany({where:{active:true},orderBy:{createdAt:"desc"}}), []),
    safeDatabaseQuery(() => db.siteSetting.findMany(), [])
  ]);
  const settings=Object.fromEntries(settingRows.map(row=>[row.key,row.value]));
  const categoryMap=new Map<string,number>();
  const subcategoryMap=new Map<string,number>();
  const brands=new Set<string>();
  for(const product of products) {
    if(product.category.trim()) categoryMap.set(product.category,(categoryMap.get(product.category)||0)+1);
    if(product.subcategory?.trim() && (!category || product.category===category)) {
      subcategoryMap.set(product.subcategory,(subcategoryMap.get(product.subcategory)||0)+1);
    }
    if(product.brand.trim()) brands.add(product.brand);
  }
  const categories=Array.from(categoryMap.entries()).sort((a,b)=>a[0].localeCompare(b[0]));
  const subcategories=Array.from(subcategoryMap.entries()).sort((a,b)=>a[0].localeCompare(b[0]));
  const brandOptions=Array.from(brands).sort((a,b)=>a.localeCompare(b));

  const query=q.toLowerCase();
  const filtered=products.filter(product=>{
    if(category && product.category!==category) return false;
    if(subcategory && product.subcategory!==subcategory) return false;
    if(brand && product.brand!==brand) return false;
    if(min!==null && product.price<min) return false;
    if(max!==null && product.price>max) return false;
    if(availability==="in" && product.stock<=0) return false;
    if(availability==="out" && product.stock>0) return false;
    if(collection==="best" && !product.best) return false;
    if(collection==="new" && !product.isNew) return false;
    if(collection==="sale" && !(product.was && product.was>product.price)) return false;
    if(collection==="featured" && !product.best) return false;
    if(query) {
      const searchable=`${product.name} ${product.brand} ${product.category} ${product.subcategory??""}`.toLowerCase();
      if(!searchable.includes(query)) return false;
    }
    return true;
  });

  filtered.sort((a,b)=>{
    if(sort==="low") return a.price-b.price;
    if(sort==="high") return b.price-a.price;
    if(sort==="new") return Number(b.isNew)-Number(a.isNew)||b.createdAt.getTime()-a.createdAt.getTime();
    if(sort==="best") return Number(b.best)-Number(a.best)||b.createdAt.getTime()-a.createdAt.getTime();
    return Number(b.best)-Number(a.best)||b.createdAt.getTime()-a.createdAt.getTime();
  });

  const pageSize=12;
  const pageCount=Math.max(1,Math.ceil(filtered.length/pageSize));
  const safePage=Math.min(page,pageCount);
  const list=filtered.slice((safePage-1)*pageSize,safePage*pageSize);

  const withParam=(key:string,value:string) => {
    const next=new URLSearchParams();
    for(const [param,raw] of Object.entries(params)) {
      if(typeof raw==="string" && param!==key && param!=="page" && !(key==="category" && param==="subcategory")) next.set(param,raw);
    }
    if(value) next.set(key,value);
    return `/shop${next.size?`?${next.toString()}`:""}`;
  };
  const clearParam=(key:string) => withParam(key,"");
  const paginationParams=(target:number) => withParam("page",target>1?String(target):"");

  return <div className="shop-page">
    <header className="shop-header">
      <div className="shop-header-inner">
        <nav className="shop-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Shop</span></nav>
        <div className="shop-heading-row">
          <div>
            <p className="eyebrow">THE GLAMIFY COLLECTION</p>
            <h1>Discover your<br/><em>beauty essentials.</em></h1>
          </div>
          <p className="shop-description">Explore our collection of beauty, skincare, makeup and personal care essentials, carefully selected to elevate your everyday routine.</p>
        </div>
      </div>
    </header>

    <nav className="shop-category-nav" aria-label="Shop categories">
      <div className="shop-category-nav-inner">
        <Link href={clearParam("category")} className={!category?"is-active":""}>All Products <span>{products.length}</span></Link>
        {categories.map(([name,count])=><Link key={name} href={withParam("category",name)} className={category===name?"is-active":""}>{categoryName(name)} <span>{count}</span></Link>)}
      </div>
    </nav>

    {settings.shopBannerActive==="true"&&<section className="shop-promo-banner" aria-label="Beauty promotion">
      {settings.shopBannerImage&&<Image src={settings.shopBannerImage} alt="" fill sizes="(max-width: 760px) 100vw, 1440px" loading="lazy"/>}
      <div className="shop-promo-copy">
        <p className="eyebrow">LIMITED BEAUTY OFFERS</p>
        <h2>{settings.shopBannerTitle||"Your beauty favourites, for less."}</h2>
        <p>{settings.shopBannerDescription||"Discover exclusive offers on selected beauty and cosmetic essentials."}</p>
        <Link href={settings.shopBannerHref?.startsWith("/")&&!settings.shopBannerHref.startsWith("//")?settings.shopBannerHref:"/shop?collection=sale"} className="button button-light">{settings.shopBannerCta||"Explore beauty deals"}</Link>
      </div>
    </section>}

    <div className="shop-layout">
      <ShopFilters
        categories={categories.map(([name,count])=>({name:categoryName(name),count,value:name}))}
        subcategories={subcategories.map(([name,count])=>({name,count,value:name}))}
        brands={brandOptions}
        state={{q,category,subcategory,brand,availability,collection,sort,min:min??"",max:max??""}}
      />
      <main className="shop-results" id="shop-results">
        <div className="shop-results-toolbar">
          <p><strong>{filtered.length}</strong> {filtered.length===1?"product":"products"}{q?` matching "${q}"`:category?` in ${categoryName(category)}`:""}</p>
          <form action="/shop" className="shop-sort">
            {category&&<input type="hidden" name="category" value={category}/>}
            {subcategory&&<input type="hidden" name="subcategory" value={subcategory}/>}
            {brand&&<input type="hidden" name="brand" value={brand}/>}
            {availability&&<input type="hidden" name="availability" value={availability}/>}
            {collection&&<input type="hidden" name="collection" value={collection}/>}
            {min!==null&&<input type="hidden" name="min" value={min}/>}
            {max!==null&&<input type="hidden" name="max" value={max}/>}
            {q&&<input type="hidden" name="q" value={q}/>}
            <label htmlFor="shop-sort">Sort by</label>
            <select id="shop-sort" name="sort" defaultValue={sort}>
              <option value="">Recommended</option>
              <option value="new">Newest arrivals</option>
              <option value="best">Best selling</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
            <button type="submit" className="shop-sort-submit">Apply</button>
          </form>
        </div>

        {(q||category||subcategory||brand||availability||collection||min!==null||max!==null)&&<div className="active-filters" aria-label="Active filters">
          {q&&<Link href={clearParam("q")}>Search: {q}<span aria-hidden="true">Ã—</span></Link>}
          {category&&<Link href={clearParam("category")}>{categoryName(category)}<span aria-hidden="true">Ã—</span></Link>}
          {subcategory&&<Link href={clearParam("subcategory")}>{subcategory}<span aria-hidden="true">Ã—</span></Link>}
          {brand&&<Link href={clearParam("brand")}>{brand}<span aria-hidden="true">Ã—</span></Link>}
          {availability&&<Link href={clearParam("availability")}>{availability==="in"?"In stock":"Out of stock"}<span aria-hidden="true">Ã—</span></Link>}
          {collection&&<Link href={clearParam("collection")}>{collectionLabels[collection]||collection}<span aria-hidden="true">Ã—</span></Link>}
          {min!==null&&<Link href={clearParam("min")}>From {kes(min)}<span aria-hidden="true">Ã—</span></Link>}
          {max!==null&&<Link href={clearParam("max")}>Up to {kes(max)}<span aria-hidden="true">Ã—</span></Link>}
          <Link className="clear-filters" href="/shop">Clear all</Link>
        </div>}

        {list.length?<Grid list={list}/>:<div className="shop-empty">
          <p className="eyebrow">THE GLAMIFY COLLECTION</p>
          <h2>{q?"We couldn&apos;t find products matching your search.":"No products found in this collection yet."}</h2>
          <p>Try a broader search or clear your filters to explore more beauty essentials.</p>
          <Link href="/shop" className="button button-dark">Explore all products</Link>
        </div>}

        {pageCount>1&&<nav className="shop-pagination" aria-label="Product pagination">
          {safePage>1&&<Link href={paginationParams(safePage-1)} rel="prev" aria-label="Previous page">          ← Previous</Link>}
          {Array.from({length:pageCount},(_,index)=>index+1).filter(target=>target===1||target===pageCount||Math.abs(target-safePage)<=1).map(target=><Link key={target} href={paginationParams(target)} className={target===safePage?"is-active":""} aria-current={target===safePage?"page":undefined}>{target}</Link>)}
          {safePage<pageCount&&<Link href={paginationParams(safePage+1)} rel="next" aria-label="Next page">          Next →</Link>}
        </nav>}
      </main>
    </div>
  </div>;
}

