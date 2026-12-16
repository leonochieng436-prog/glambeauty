"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CartProvider } from "@/components/cart";
import { Header } from "@/components/ui";

type StorefrontSettings=Record<string,string>;
const safeExternal=(value:string|undefined,fallback:string) => {
  try { const url=new URL(value||""); return url.protocol==="https:"?url.toString():fallback; }
  catch { return fallback; }
};
function Footer({settings}:{settings:StorefrontSettings}) {
  const whatsapp=safeExternal(settings.whatsapp,"https://wa.me/254738783355");
  return <footer className="footer">
    <div className="footer-grid">
      <div><Link href="/" className="footer-brand">GLAMIFY<span>BEAUTY</span></Link><p>{settings.brandStory||"Beauty essentials chosen to help you express your individuality and feel confident every day."}</p><div className="social-links"><a href={safeExternal(settings.instagram,"https://instagram.com")} aria-label="Instagram">IG</a><a href={safeExternal(settings.facebook,"https://facebook.com")} aria-label="Facebook">FB</a><a href={safeExternal(settings.tiktok,"https://tiktok.com")} aria-label="TikTok">TK</a></div></div>
      <div><h2>Shop</h2><Link href="/shop?category=Skincare">Skincare</Link><Link href="/shop?category=Makeup">Makeup</Link><Link href="/shop?category=Haircare">Haircare</Link><Link href="/shop?category=Body+Care">Body Care</Link><Link href="/shop?category=Fragrances">Fragrances</Link></div>
      <div><h2>Customer care</h2><Link href="/checkout">Track an order</Link><Link href="/checkout">Shipping & delivery</Link><Link href="/checkout">Returns</Link><a href={whatsapp}>WhatsApp</a></div>
      <div><h2>Visit us</h2><p>Nationwide delivery across Kenya</p><p>Mon–Sat · 8am–6pm</p><p>{settings.contactEmail||"hello@glamifybeauty.co.ke"}</p><p>{settings.contactPhone||"0738 783 355"}</p></div>
    </div>
    <div className="footer-bottom"><p>© {new Date().getFullYear()} GlamifyBeauty</p><div><a href="#">Privacy</a><a href="#">Terms</a><span>VISA</span><span>M-PESA</span></div></div>
  </footer>;
}

export function SiteShell({children}:{children:React.ReactNode}) {
  const isAdmin = usePathname().startsWith("/admin");
  const [settings,setSettings]=useState<StorefrontSettings>({});
  useEffect(()=>{
    if(isAdmin) return;
    fetch("/api/storefront-settings").then(async response=>{
      if(!response.ok) throw new Error("Could not load storefront settings.");
      setSettings(await response.json());
    }).catch(error=>console.error(error));
  },[isAdmin]);
  if (isAdmin) return <main>{children}</main>;
  return <CartProvider><Header announcement={settings.announcement}/><main>{children}</main><Footer settings={settings}/></CartProvider>;
}
