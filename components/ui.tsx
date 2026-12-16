"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./cart";
import { kes, type Product } from "@/lib/products";

const SearchIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>;
const BagIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>;
const HeartIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>;

export function Header({announcement}:{announcement?:string}) {
  const {items,set} = useCart();
  const count = Object.values(items).reduce((a,b)=>a+b.qty,0);
  const [menu,setMenu] = useState(false);
  const [search,setSearch] = useState(false);
  const [cart,setCart] = useState(false);
  const [wishlistCount,setWishlistCount] = useState(0);
  useEffect(() => {
    const sync = () => {
      try { setWishlistCount(Object.keys(JSON.parse(localStorage.getItem("glamify-wishlist") || "{}")).length); } catch {}
    };
    sync();
    window.addEventListener("glamify-wishlist",sync);
    return () => window.removeEventListener("glamify-wishlist",sync);
  },[]);
  return <>
    <p className="announcement">{announcement||"YOUR BEAUTY ESSENTIALS, DELIVERED TO YOUR DOOR | FREE DELIVERY ON ORDERS ABOVE KES 5,000"}</p>
    <header className="site-header">
      <div className="header-inner">
        <button className="menu-toggle" onClick={()=>setMenu(true)} aria-label="Open menu"><span/><span/><span/></button>
        <Link href="/" className="brand" aria-label="GlamifyBeauty home">GLAMIFY<span>BEAUTY</span></Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <Link href="/" className="active">Home</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/shop?category=Skincare">Skincare</Link>
          <Link href="/shop?category=Makeup">Makeup</Link>
          <Link href="/shop?category=Haircare">Haircare</Link>
          <Link href="/shop?category=Body+Care">Body Care</Link>
        </nav>
        <div className="header-actions">
          <button onClick={()=>setSearch(true)} aria-label="Search"><SearchIcon/><span>Search</span></button>
          <Link href="/shop" aria-label="Wishlist"><HeartIcon/><span className="action-count">{wishlistCount}</span></Link>
          <button onClick={()=>setCart(true)} aria-label={`Shopping bag with ${count} items`}><BagIcon/><span className="action-count">{count}</span></button>
        </div>
      </div>
    </header>
    {menu && <div className="drawer-backdrop" onClick={()=>setMenu(false)}>
      <aside className="mobile-drawer" onClick={e=>e.stopPropagation()}>
        <div className="drawer-heading"><span className="brand">GLAMIFY<span>BEAUTY</span></span><button onClick={()=>setMenu(false)} aria-label="Close menu">×</button></div>
        {["Home","Shop","Skincare","Makeup","Haircare","Body Care","Fragrances","Accessories"].map((label,i)=><Link key={label} onClick={()=>setMenu(false)} href={i===0?"/":i===1?"/shop":`/shop?category=${encodeURIComponent(label)}`}>{label}<span>→</span></Link>)}
      </aside>
    </div>}
    {search && <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search products">
      <button className="search-close" onClick={()=>setSearch(false)} aria-label="Close search">×</button>
      <form action="/shop" className="search-form"><label htmlFor="search-input">Find your beauty essential</label><div><input id="search-input" name="q" autoFocus placeholder="Search skincare, makeup, fragrance..."/><button aria-label="Submit search"><SearchIcon/></button></div></form>
    </div>}
    {cart && <div className="drawer-backdrop" onClick={()=>setCart(false)}>
      <aside className="cart-drawer" onClick={e=>e.stopPropagation()}>
        <div className="drawer-heading"><h2>Your bag <span>({count})</span></h2><button onClick={()=>setCart(false)} aria-label="Close bag">×</button></div>
        <div className="cart-lines">{Object.entries(items).map(([slug,line])=><div className="cart-line" key={slug}>
          <div><strong>{line.name}</strong><span>{kes(line.price)} × {line.qty}</span></div><button onClick={()=>set(slug,null)} aria-label={`Remove ${line.name}`}>Remove</button>
        </div>)}</div>
        {!count && <p className="cart-empty">Your beauty bag is waiting.</p>}
        {count>0 && <Link className="cart-checkout" href="/checkout" onClick={()=>setCart(false)}>View bag & checkout <span>→</span></Link>}
      </aside>
    </div>}
  </>;
}

export function AddButton({p}:{p:Product}) {
  const {items,set} = useCart(); const qty = items[p.slug]?.qty ?? 0;
  return <button className="quick-add-button" disabled={qty >= p.stock} onClick={()=>set(p.slug,{qty:qty+1,name:p.name,price:p.price,stock:p.stock})}><span>{qty ? `Add another (${qty})` : "Quick add"}</span><span>+</span></button>;
}
export function Swatch({p,className=""}:{p:Product;className?:string}) {
  if (p.image) return <div className={`product-image ${className}`}><Image src={p.image} alt={p.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" style={{objectFit:"cover"}}/></div>;
  return <div role="img" aria-label={p.name} className={`product-image product-swatch ${className}`}><span style={{background:p.tone}} /></div>;
}
export function Card({p}:{p:Product}) {
  return <article className="product-card">
    <Link href={`/product/${p.slug}`} className="product-link">
      <div className="product-media">
        {p.was && <span className="discount-badge">−{Math.round((1-p.price/p.was)*100)}%</span>}
        {p.isNew && <span className="new-badge">New</span>}
        <Swatch p={p}/>
        <button type="button" className="wishlist-button" aria-label={`Add ${p.name} to wishlist`} onClick={(e)=>{
          e.preventDefault();
          try { const key="glamify-wishlist"; const data=JSON.parse(localStorage.getItem(key)||"{}"); data[p.slug]=!data[p.slug]; if(!data[p.slug])delete data[p.slug]; localStorage.setItem(key,JSON.stringify(data)); window.dispatchEvent(new Event("glamify-wishlist")); } catch {}
        }}><HeartIcon/></button>
      </div>
      <p className="product-brand">{p.brand}</p>
      <h3>{p.name}</h3>
    </Link>
    <div className="product-price"><strong>{kes(p.price)}</strong>{p.was && <s>{kes(p.was)}</s>}</div>
    <div className="quick-add"><AddButton p={p}/></div>
  </article>;
}
export const Grid = ({list}:{list:Product[]}) => <div className="product-grid">{list.map(p=><Card key={p.slug} p={p}/>)}</div>;
