import type { Metadata } from "next";
import { Bodoni_Moda, Figtree } from "next/font/google";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";
const display = Bodoni_Moda({subsets:["latin"],variable:"--f-display"});
const body = Figtree({subsets:["latin"],variable:"--f-body"});
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://glamifybeauty.co.ke"),
  title:{default:"GlamifyBeauty | Beauty products in Kenya",template:"%s | GlamifyBeauty"},
  description:"Shop skincare, makeup, haircare and fragrances online in Kenya."
};
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en" className={`${display.variable} ${body.variable}`}><body className="font-sans text-ink">
    <SiteShell>{children}</SiteShell>
  </body></html>;
}
