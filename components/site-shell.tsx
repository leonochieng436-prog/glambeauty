"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CartProvider } from "@/components/cart";
import { Header } from "@/components/ui";
import { CookieConsent } from "@/components/cookie-consent";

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
      <div><h2>Customer care</h2><Link href="/checkout">Track an order</Link><Link href="/shipping-policy">Shipping & delivery</Link><Link href="/returns-and-refunds">Returns & refunds</Link><a href={whatsapp}>WhatsApp</a></div>
      <div><h2>Policies</h2><Link href="/terms-and-conditions">Terms & conditions</Link><Link href="/privacy-policy">Privacy policy</Link><Link href="/cookie-policy">Cookie policy</Link><Link href="/payment-policy">Payment policy</Link><Link href="/product-disclaimer">Product disclaimer</Link></div>
      <div><h2>Visit us</h2><p>Nationwide delivery across Kenya</p><p>Mon–Sat · 8am–6pm</p><p>{settings.contactEmail||"hello@glamifybeauty.co.ke"}</p><p>{settings.contactPhone||"0738 783 355"}</p></div>
    </div>
    <div className="footer-bottom"><p>© {new Date().getFullYear()} GlamifyBeauty</p><div><Link href="/privacy-policy">Privacy</Link><Link href="/terms-and-conditions">Terms</Link><span>VISA</span><span>M-PESA</span></div></div>
  </footer>;
}

export function SiteShell({children}:{children:React.ReactNode}) {
  const isAdmin = usePathname().startsWith("/admin");
  const [settings,setSettings]=useState<StorefrontSettings>({});
<<<<<<< HEAD
=======
  const [showScrollTop,setShowScrollTop]=useState(false);
>>>>>>> 28eaf96 (first commit)
  useEffect(()=>{
    if(isAdmin) return;
    fetch("/api/storefront-settings").then(async response=>{
      if(!response.ok) throw new Error("Could not load storefront settings.");
      setSettings(await response.json());
    }).catch(error=>console.error(error));
  },[isAdmin]);
<<<<<<< HEAD
  if (isAdmin) return <main>{children}</main>;
  return <CartProvider><Header announcement={settings.announcement}/><main>{children}</main><Footer settings={settings}/><CookieConsent/></CartProvider>;
=======
  useEffect(()=>{
    if(isAdmin) return;
    const updateScrollButton=()=>setShowScrollTop(window.scrollY>400);
    updateScrollButton();
    window.addEventListener("scroll",updateScrollButton,{passive:true});
    return ()=>window.removeEventListener("scroll",updateScrollButton);
  },[isAdmin]);
  if (isAdmin) return <main>{children}</main>;
  const whatsapp=safeExternal(settings.whatsapp,"https://wa.me/254738783355");
  return <CartProvider>
    <Header announcement={settings.announcement}/>
    <main>{children}</main>
    <Footer settings={settings}/>
    <div className="floating-actions" aria-label="Quick actions">
      {showScrollTop&&<button type="button" className="scroll-top-button" aria-label="Scroll to top"
        onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7"/>
        </svg>
      </button>}
      <a className="whatsapp-float-button" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat with GlamifyBeauty on WhatsApp">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2a9.8 9.8 0 0 0-8.48 14.72L2.4 22l5.42-1.42A9.83 9.83 0 1 0 12.04 2Zm0 17.93a8.05 8.05 0 0 1-4.1-1.12l-.29-.17-3.22.84.86-3.13-.19-.32a8.08 8.08 0 1 1 6.94 3.9Zm4.43-6.05c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.19-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.39 1.37.5.58.18 1.1.16 1.52.1.46-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z"/>
        </svg>
      </a>
    </div>
    <CookieConsent/>
  </CartProvider>;
>>>>>>> 28eaf96 (first commit)
}
