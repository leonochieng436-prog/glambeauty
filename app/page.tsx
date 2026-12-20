<<<<<<< HEAD
import { db } from "@/lib/db";
=======
import { db, safeDatabaseQuery } from "@/lib/db";
import type { Metadata } from "next";
>>>>>>> 28eaf96 (first commit)
export const dynamic = "force-dynamic";
import Image from "next/image";
import Link from "next/link";
import { Grid } from "@/components/ui";
import { subscribe } from "@/app/admin/actions";
import { journalPosts } from "@/lib/journal";

const safeImage=(value:string|undefined,fallback:string) => {
  try { const url=new URL(value||""); return url.protocol==="https:"?url.toString():fallback; }
  catch { return fallback; }
};
const heroFallback="/images/Radiant%20Skincare%20Ritual%20on%20Red.png";
const allowedCategoryImage=(value:string|null) => {
  if(!value) return false;
  try { const url=new URL(value); return url.protocol==="https:"&&(url.hostname==="images.unsplash.com"||url.hostname.endsWith(".cloudinary.com")); }
  catch { return false; }
};
const categoryFallbacks:Record<string,string> = {
  skincare:"https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=1200&q=85",
  makeup:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=85",
  haircare:"https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=85",
  "body care":"https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=1200&q=85",
  fragrances:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=85",
  accessories:"https://images.unsplash.com/photo-1620464003286-a5b0d79f32c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&q=80&w=1080",
  "beauty accessories":"https://images.unsplash.com/photo-1620464003286-a5b0d79f32c2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&q=80&w=1080"
};
const categoryDescriptions:Record<string,string> = {
  skincare:"Care for your skin. Reveal your natural glow.",
  makeup:"Discover the products that define your look.",
  haircare:"Give your hair the attention it deserves.",
  "body care":"Everyday essentials for head-to-toe care.",
  fragrances:"Find a scent that leaves an impression.",
  accessories:"The finishing touches to your beauty routine.",
  "beauty accessories":"The finishing touches to your beauty routine."
};

<<<<<<< HEAD
export default async function Home({searchParams}:{searchParams:Promise<{newsletter?:string;unsubscribe?:string}>}) {
  const [{newsletter,unsubscribe},products,settingRows] = await Promise.all([
    searchParams,db.product.findMany({where:{active:true},orderBy:{name:"asc"}}),db.siteSetting.findMany()
=======
export const metadata: Metadata = {
  title: "GlamifyBeauty | Beauty products in Kenya",
  description: "Shop skincare, makeup, haircare, body care, fragrances and beauty accessories online in Kenya.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "GlamifyBeauty | Beauty products in Kenya",
    description: "Shop skincare, makeup, haircare, body care, fragrances and beauty accessories online in Kenya.",
    url: "/"
  }
};

export default async function Home({searchParams}:{searchParams:Promise<{newsletter?:string;unsubscribe?:string}>}) {
  const {newsletter,unsubscribe}=await searchParams;
  const [products,settingRows]=await Promise.all([
    safeDatabaseQuery(() => db.product.findMany({where:{active:true},orderBy:{name:"asc"}}), []),
    safeDatabaseQuery(() => db.siteSetting.findMany(), [])
>>>>>>> 28eaf96 (first commit)
  ]);
  const settings=Object.fromEntries(settingRows.map(row=>[row.key,row.value]));
  const best = products.filter(p=>p.best).slice(0,4);
  const newArrivals = products.filter(p=>p.isNew).slice(0,4);
  const deals = products.filter(p=>p.was && p.was>p.price).slice(0,4);
  const categoryGroups=new Map<string,typeof products>();
  for(const product of products) {
    const key=product.category;
    if(!key.trim()) continue;
    const group=categoryGroups.get(key);
    if(group) group.push(product);
    else categoryGroups.set(key,[product]);
  }
  const categoryOrder=["skincare","makeup","haircare","body care","fragrances","accessories","beauty accessories"];
  const categoryCards=Array.from(categoryGroups.entries()).sort(([a],[b])=>{
    const aKey=a.trim().toLowerCase(),bKey=b.trim().toLowerCase();
    const aOrder=categoryOrder.indexOf(aKey),bOrder=categoryOrder.indexOf(bKey);
    return (aOrder<0?categoryOrder.length:aOrder)-(bOrder<0?categoryOrder.length:bOrder)||a.localeCompare(b);
  }).map(([categoryValue,items])=>{
    const category=categoryValue.trim();
    const key=category.toLowerCase();
    const productImage=items.filter(product=>allowedCategoryImage(product.image)).sort((a,b)=>Number(b.best)-Number(a.best)||Number(b.isNew)-Number(a.isNew))[0]?.image??null;
    const displayName=key==="accessories"?"Beauty Accessories":category;
    return {
      categoryValue,
      displayName,
      count:items.length,
      description:categoryDescriptions[key]??`Explore our ${category.toLowerCase()} essentials, selected for your everyday routine.`,
      image:productImage||categoryFallbacks[key]||null
    };
  });
  return <>
    <section className="hero" style={{backgroundImage:`linear-gradient(90deg,rgba(241,240,236,.45) 0%,rgba(241,240,236,.84) 30%,rgba(241,240,236,.9) 54%,rgba(241,240,236,.38) 100%),url("${safeImage(settings.heroImage,heroFallback)}")`}}>
      <div className="hero-copy">
        <p className="eyebrow">{settings.heroEyebrow||"YOUR BEAUTY DESTINATION"}</p>
        <h1>{(settings.heroTitle||"Beauty that speaks.\nConfidence that shows.").split("\n").map((line,index)=><span key={index}>{index===1?<em>{line}</em>:line}{index===0&&<br/>}</span>)}</h1>
        {settings.heroDescription&&<p className="hero-description">{settings.heroDescription}</p>}
        
        <div className="hero-actions"><Link href={settings.heroCtaHref?.startsWith("/")&&!settings.heroCtaHref.startsWith("//")?settings.heroCtaHref:"/shop"} className="button button-dark">{settings.heroCtaText||"Explore collection"}</Link><Link href="/shop?sort=best" className="text-link">Shop best sellers <span>→</span></Link></div>
      </div>
      <div className="hero-caption"><span>01</span><p>The beauty of<br/>being yourself</p></div>
    </section>

    <section className="value-strip" aria-label="GlamifyBeauty benefits">
      {[["AUTHENTIC","Authentic beauty products"],["QUALITY","Quality you can trust"],["DELIVERY","Convenient nationwide delivery"],["SUPPORT","Dedicated customer support"]].map(([title,text])=><div key={title}><span>{title}</span><p>{text}</p></div>)}
    </section>

    <section className="home-section category-section" aria-labelledby="category-title">
      <div className="category-section-inner">
        <div className="category-section-heading">
          <div><p className="eyebrow">EXPLORE THE COLLECTION</p><h2 id="category-title">Beauty, categorized.</h2><p>Everything you need to look good, feel confident and elevate your everyday beauty routine.</p></div>
          <Link href="/shop" className="category-all-link">View all categories <span aria-hidden="true">→</span></Link>
        </div>
        {categoryCards.length ? <div className="category-grid">{categoryCards.map((item,index)=><Link key={item.categoryValue} href={`/shop?category=${encodeURIComponent(item.categoryValue)}`} className={`category-card category-card-${index+1}${item.image?"":" category-card-no-image"}`}>
          {item.image?<Image src={safeImage(item.image,"")} alt={`${item.displayName} collection`} fill sizes={index===0?"(max-width: 760px) 100vw, (max-width: 1024px) 100vw, 50vw":"(max-width: 760px) 50vw, (max-width: 1024px) 50vw, 25vw"} loading="lazy"/>:<span className="category-image-empty" aria-hidden="true"/>}
          <span className="category-shade" aria-hidden="true"/>
          <div className="category-card-content"><span className="category-count">{item.count} {item.count===1?"product":"products"}</span><h3>{item.displayName}</h3><p>{item.description}</p><span className="category-cta">Explore <span aria-hidden="true">→</span></span></div>
        </Link>)}</div>:<div className="category-empty"><p>Our beauty collections are being curated.</p><Link href="/shop" className="category-all-link">Explore the shop <span aria-hidden="true">→</span></Link></div>}
      </div>
    </section>

    <section className="home-section">
      <div className="section-heading section-heading-row"><div><p className="eyebrow">MOST LOVED</p><h2>The beauty edit: bestsellers</h2><p>Discover the products everyone is loving.</p></div><Link href="/shop?sort=best" className="text-link">View all bestsellers <span>→</span></Link></div>
      {best.length ? <Grid list={best}/> : <p className="empty-state">Bestsellers are being curated. Explore the full collection in the meantime.</p>}
    </section>

    <section className="campaign-banner">
      <img src={safeImage(settings.campaignImage,"https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=1800&q=90")} alt="Beauty campaign" loading="lazy"/>
      <div className="campaign-copy"><p className="eyebrow">THE NEW BEAUTY MOOD</p><h2>{(settings.campaignTitle||"Your glow.\nYour rules.").split("\n").map((line,index)=><span key={index}>{index===1?<em>{line}</em>:line}{index===0&&<br/>}</span>)}</h2><p>{settings.campaignDescription||"Everything you need to elevate your beauty routine, all in one place."}</p><Link href={settings.campaignCtaHref?.startsWith("/")&&!settings.campaignCtaHref.startsWith("//")?settings.campaignCtaHref:"/shop"} className="button button-light">{settings.campaignCtaText||"Shop the collection"}</Link></div>
    </section>

    <section className="home-section">
      <div className="section-heading section-heading-row"><div><p className="eyebrow">JUST LANDED</p><h2>Fresh finds, just for you.</h2><p>Meet the latest additions to your beauty collection.</p></div><Link href="/shop?sort=new" className="text-link">View all new arrivals <span>→</span></Link></div>
      {newArrivals.length ? <Grid list={newArrivals}/> : <p className="empty-state">New arrivals are on the way. Discover our current collection now.</p>}
    </section>

    {deals.length > 0 && <section className="home-section deals-section">
      <div className="section-heading section-heading-row"><div><p className="eyebrow">LIMITED-TIME PRICES</p><h2>Beauty deals you don&apos;t want to miss.</h2></div><Link href="/shop" className="text-link">Shop all offers <span>→</span></Link></div>
      <Grid list={deals}/>
    </section>}

<<<<<<< HEAD
    <section className="brand-story" style={settings.brandStoryImage?{backgroundImage:`linear-gradient(90deg,rgba(241,238,231,.97) 0%,rgba(241,238,231,.93) 38%,rgba(241,238,231,.75) 58%,rgba(241,238,231,.12) 100%),url("${safeImage(settings.brandStoryImage,"https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=1600&q=85")}")`}:undefined}>
=======
    <section className="brand-story" style={{backgroundImage:'linear-gradient(90deg,rgba(241,238,231,.97) 0%,rgba(241,238,231,.93) 38%,rgba(241,238,231,.75) 58%,rgba(241,238,231,.12) 100%),url("/images/Luxury%20Red%20Skincare%20Advertisement.png")'}}>
>>>>>>> 28eaf96 (first commit)
      <div className="brand-story-copy"><p className="eyebrow">THE GLAMIFY BEAUTY STORY</p><h2>More than beauty.<br/><em>It&apos;s your expression.</em></h2><p>{settings.brandStory||"At GlamifyBeauty, we believe beauty is personal. That’s why we bring together beauty and cosmetic essentials that help you express your individuality, enhance your routine and embrace your confidence."}</p><ul><li>Carefully selected products</li><li>Convenient shopping experience</li><li>Customer-focused service</li><li>Reliable delivery</li></ul><Link href="/shop" className="text-link">Discover GlamifyBeauty <span>→</span></Link></div>
    </section>

    <section className="home-section journal-section" aria-labelledby="journal-title">
      <div className="journal-section-inner">
        <div className="section-heading section-heading-row journal-section-heading">
          <div>
            <p className="eyebrow">THE GLAMIFY BEAUTY JOURNAL</p>
            <h2 id="journal-title">A little beauty inspiration.</h2>
            <p>Thoughtful skincare, makeup and beauty guides to help you find what feels right for your everyday routine.</p>
          </div>
          <Link href="/journal" className="journal-view-all">Explore the journal <span aria-hidden="true">→</span></Link>
        </div>
        <div className="journal-grid">
          {journalPosts.map((post,index)=><article className="journal-card" key={post.slug}>
            <Link href={`/journal/${post.slug}`} className="journal-card-image">
              <Image src={post.image} alt={post.imageAlt} fill sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 33vw"/>
            </Link>
            <div className="journal-card-content">
              <div className="journal-card-meta"><span>{post.category}</span><span className="journal-card-index">{String(index+1).padStart(2,"0")} / {String(journalPosts.length).padStart(2,"0")}</span></div>
              <h3><Link href={`/journal/${post.slug}`}>{post.title}</Link></h3>
              <p>{post.description}</p>
              <Link href={`/journal/${post.slug}`} className="journal-card-read">Read the story <span aria-hidden="true">→</span></Link>
            </div>
          </article>)}
        </div>
      </div>
    </section>

    <section className="newsletter" id="newsletter">
      <div><p className="eyebrow">THE GLOW LETTER</p><h2>Let&apos;s keep the glow going.</h2></div>
<<<<<<< HEAD
      <form action={subscribe}><label htmlFor="newsletter-email">Be the first to discover new arrivals, exclusive offers and beauty inspiration.</label><div><input id="newsletter-email" name="email" type="email" required placeholder="Email address"/><button type="submit">Subscribe <span>→</span></button></div><label className="newsletter-consent"><input name="consent" type="checkbox" required/> I agree to receive GlamifyBeauty updates and offers.</label><p>{newsletter==="subscribed"?"Thanks for subscribing. Your preferences have been saved.":newsletter==="unsubscribed"?"You are unsubscribed.":"You may unsubscribe at any time."}{newsletter==="subscribed"&&unsubscribe&&<> <Link href={`/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribe)}`} className="underline">Manage subscription preferences</Link></>}</p></form>
=======
      <form className="newsletter-form" action={subscribe}>
        <label htmlFor="newsletter-email">Be the first to discover new arrivals, exclusive offers and beauty inspiration.</label>
        <div className="newsletter-signup">
          <input id="newsletter-email" name="email" type="email" required autoComplete="email" placeholder="Email address" aria-label="Email address"/>
          <button type="submit">Subscribe <span aria-hidden="true">→</span></button>
        </div>
        <label className="newsletter-consent">
          <input name="consent" type="checkbox" required/>
          <span>I agree to receive GlamifyBeauty updates and offers.</span>
        </label>
        <p className="newsletter-status" aria-live="polite">
          {newsletter==="subscribed"
            ? "Thanks for subscribing. Your preferences have been saved."
            : newsletter==="unsubscribed"
              ? "You are unsubscribed."
              : "You may unsubscribe at any time."}
          {newsletter==="subscribed"&&unsubscribe&&<> <Link href={`/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribe)}`} className="underline">Manage subscription preferences</Link></>}
        </p>
      </form>
>>>>>>> 28eaf96 (first commit)
    </section>
  </>;
}
