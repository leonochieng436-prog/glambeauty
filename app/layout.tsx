import type { Metadata } from "next";
import Link from "next/link";
import { Bodoni_Moda, Figtree } from "next/font/google";
import { CartProvider } from "@/components/cart";
import { Header } from "@/components/ui";
import "./globals.css";
const display = Bodoni_Moda({subsets:["latin"],variable:"--f-display"});
const body = Figtree({subsets:["latin"],variable:"--f-body"});
export const metadata: Metadata = { title:{default:"GlamifyBeauty | Beauty products in Kenya",template:"%s | GlamifyBeauty"}, description:"Shop skincare, makeup, haircare and fragrances online in Kenya." };
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en" className={`${display.variable} ${body.variable}`}><body className="font-sans text-ink">
    <CartProvider><Header/><main>{children}</main>
    <footer className="footer">
      <div className="footer-grid">
        <div><Link href="/" className="footer-brand">GLAMIFY<span>BEAUTY</span></Link><p>Beauty essentials chosen to help you express your individuality and feel confident every day.</p><div className="social-links"><a href="https://instagram.com" aria-label="Instagram">IG</a><a href="https://facebook.com" aria-label="Facebook">FB</a><a href="https://tiktok.com" aria-label="TikTok">TK</a></div></div>
        <div><h2>Shop</h2><Link href="/shop?category=Skincare">Skincare</Link><Link href="/shop?category=Makeup">Makeup</Link><Link href="/shop?category=Haircare">Haircare</Link><Link href="/shop?category=Body+Care">Body Care</Link><Link href="/shop?category=Fragrances">Fragrances</Link></div>
        <div><h2>Customer care</h2><Link href="/checkout">Track an order</Link><Link href="/checkout">Shipping & delivery</Link><Link href="/checkout">Returns</Link><a href="https://wa.me/254738783355">WhatsApp</a></div>
        <div><h2>Visit us</h2><p>Nationwide delivery across Kenya</p><p>Mon–Sat · 8am–6pm</p><p>hello@glamifybeauty.co.ke</p></div>
      </div>
      <div className="footer-bottom"><p>© {new Date().getFullYear()} GlamifyBeauty</p><div><a href="#">Privacy</a><a href="#">Terms</a><span>VISA</span><span>M-PESA</span></div></div>
    </footer></CartProvider>
  </body></html>;
}
