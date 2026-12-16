import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { Grid } from "@/components/ui";
import { categories } from "@/lib/products";

export default async function Home() {
  const products = await db.product.findMany({where:{active:true},orderBy:{name:"asc"}});
  const best = products.filter(p=>p.best).slice(0,4);
  const newArrivals = products.filter(p=>p.isNew).slice(0,4);
  const deals = products.filter(p=>p.was && p.was>p.price).slice(0,4);
  const categoryImages:Record<string,string> = {
    Skincare:"https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=900&q=85",
    Makeup:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85",
    Haircare:"https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85",
    "Body Care":"https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=85",
    Fragrances:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85",
    Accessories:"https://images.unsplash.com/photo-1512496015851-a90fb38ba496?auto=format&fit=crop&w=900&q=85"
  };
  return <>
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">YOUR BEAUTY DESTINATION</p>
        <h1>Beauty that speaks.<br/><em>Confidence that shows.</em></h1>
        <p className="hero-description">Discover beauty essentials that celebrate your individuality. From everyday skincare to statement-making cosmetics, find everything you need to look and feel your best.</p>
        <div className="hero-actions"><Link href="/shop" className="button button-dark">Explore collection</Link><Link href="/shop?sort=best" className="text-link">Shop best sellers <span>→</span></Link></div>
      </div>
      <div className="hero-caption"><span>01</span><p>The beauty of<br/>being yourself</p></div>
    </section>

    <section className="value-strip" aria-label="GlamifyBeauty benefits">
      {[["AUTHENTIC","Authentic beauty products"],["QUALITY","Quality you can trust"],["DELIVERY","Convenient nationwide delivery"],["SUPPORT","Dedicated customer support"]].map(([title,text])=><div key={title}><span>{title}</span><p>{text}</p></div>)}
    </section>

    <section className="home-section category-section">
      <div className="section-heading"><p className="eyebrow">SHOP YOUR ROUTINE</p><h2>Your beauty, your way.</h2><p>Explore carefully selected essentials for every part of your beauty routine.</p></div>
      <div className="category-grid">{categories.map((category,index)=><Link key={category} href={`/shop?category=${encodeURIComponent(category)}`} className={`category-card category-${index+1}`}>
        <img src={categoryImages[category]} alt={`${category} collection`} loading="lazy"/>
        <span className="category-shade"/>
        <div><h3>{category}</h3><p>Explore <span>→</span></p></div>
      </Link>)}</div>
    </section>

    <section className="home-section">
      <div className="section-heading section-heading-row"><div><p className="eyebrow">MOST LOVED</p><h2>The beauty edit: bestsellers</h2><p>Discover the products everyone is loving.</p></div><Link href="/shop?sort=best" className="text-link">View all bestsellers <span>→</span></Link></div>
      {best.length ? <Grid list={best}/> : <p className="empty-state">Bestsellers are being curated. Explore the full collection in the meantime.</p>}
    </section>

    <section className="campaign-banner">
      <img src="https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=1800&q=90" alt="Beauty campaign" loading="lazy"/>
      <div className="campaign-copy"><p className="eyebrow">THE NEW BEAUTY MOOD</p><h2>Your glow.<br/><em>Your rules.</em></h2><p>Everything you need to elevate your beauty routine, all in one place.</p><Link href="/shop" className="button button-light">Shop the collection</Link></div>
    </section>

    <section className="home-section">
      <div className="section-heading section-heading-row"><div><p className="eyebrow">JUST LANDED</p><h2>Fresh finds, just for you.</h2><p>Meet the latest additions to your beauty collection.</p></div><Link href="/shop?sort=new" className="text-link">View all new arrivals <span>→</span></Link></div>
      {newArrivals.length ? <Grid list={newArrivals}/> : <p className="empty-state">New arrivals are on the way. Discover our current collection now.</p>}
    </section>

    {deals.length > 0 && <section className="home-section deals-section">
      <div className="section-heading section-heading-row"><div><p className="eyebrow">LIMITED-TIME PRICES</p><h2>Beauty deals you don&apos;t want to miss.</h2></div><Link href="/shop" className="text-link">Shop all offers <span>→</span></Link></div>
      <Grid list={deals}/>
    </section>}

    <section className="brand-story">
      <div className="brand-story-image"><img src="https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=1100&q=85" alt="Woman expressing personal style" loading="lazy"/></div>
      <div className="brand-story-copy"><p className="eyebrow">THE GLAMIFY BEAUTY STORY</p><h2>More than beauty.<br/><em>It&apos;s your expression.</em></h2><p>At GlamifyBeauty, we believe beauty is personal. That&apos;s why we bring together beauty and cosmetic essentials that help you express your individuality, enhance your routine and embrace your confidence.</p><ul><li>Carefully selected products</li><li>Convenient shopping experience</li><li>Customer-focused service</li><li>Reliable delivery</li></ul><Link href="/shop" className="text-link">Discover GlamifyBeauty <span>→</span></Link></div>
    </section>

    <section className="home-section journal-section">
      <div className="section-heading section-heading-row"><div><p className="eyebrow">THE GLAMIFY BEAUTY JOURNAL</p><h2>A little beauty inspiration.</h2></div><Link href="/shop" className="text-link">Explore the journal <span>→</span></Link></div>
      <div className="journal-grid">
        {[["Skin confidence starts with a simple routine","Skincare guide","https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=85"],["A modern approach to statement makeup","Makeup inspiration","https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85"],["Everyday rituals for hair that feels alive","Haircare ritual","https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=85"]].map(([title,tag,image])=><article key={title}><div className="journal-image"><img src={image} alt="" loading="lazy"/></div><p className="eyebrow">{tag}</p><h3>{title}</h3><Link href="/shop" className="text-link">Read story <span>→</span></Link></article>)}
      </div>
    </section>

    <section className="newsletter">
      <div><p className="eyebrow">THE GLOW LETTER</p><h2>Let&apos;s keep the glow going.</h2></div>
      <form action="#"><label htmlFor="newsletter-email">Be the first to discover new arrivals, exclusive offers and beauty inspiration.</label><div><input id="newsletter-email" type="email" required placeholder="Email address"/><button type="submit">Subscribe <span>→</span></button></div><p>By subscribing, you agree to receive beauty news and offers from GlamifyBeauty.</p></form>
    </section>
  </>;
}
