import type { Metadata } from "next";
import { Bodoni_Moda, Figtree } from "next/font/google";
import { SiteShell } from "@/components/site-shell";
<<<<<<< HEAD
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
=======
import { AppLoader } from "@/components/app-loader";
import "./globals.css";
const display = Bodoni_Moda({subsets:["latin"],variable:"--f-display"});
const body = Figtree({subsets:["latin"],variable:"--f-body"});
const siteUrl = process.env.SITE_URL || "https://glamifybeauty.co.ke";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "GlamifyBeauty | Beauty products in Kenya", template: "%s | GlamifyBeauty" },
  description: "Shop skincare, makeup, haircare and fragrances online in Kenya.",
  applicationName: "GlamifyBeauty",
  keywords: ["beauty products Kenya", "skincare Kenya", "makeup Kenya", "haircare Kenya", "beauty shop Kenya"],
  authors: [{ name: "GlamifyBeauty" }],
  creator: "GlamifyBeauty",
  publisher: "GlamifyBeauty",
  category: "Beauty",
  openGraph: {
    type: "website",
    locale: "en_KE",
    siteName: "GlamifyBeauty",
    title: "GlamifyBeauty | Beauty products in Kenya",
    description: "Shop skincare, makeup, haircare and fragrances online in Kenya.",
    url: "/"
  },
  twitter: {
    card: "summary_large_image",
    title: "GlamifyBeauty | Beauty products in Kenya",
    description: "Shop skincare, makeup, haircare and fragrances online in Kenya."
  },
  robots: { index: true, follow: true }
};

export default function Layout({children}:{children:React.ReactNode}) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "GlamifyBeauty",
    url: siteUrl,
    logo: `${siteUrl}/icon.svg`,
    email: "hello@glamifybeauty.co.ke",
    sameAs: []
  };
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "GlamifyBeauty",
    url: siteUrl,
    inLanguage: "en-KE",
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/shop?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };

  return <html lang="en-KE" className={`${display.variable} ${body.variable}`}>
    <body className="font-sans text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c")}}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(websiteSchema).replace(/</g, "\\u003c")}}/>
      <AppLoader/>
      <SiteShell>{children}</SiteShell>
    </body>
  </html>;
>>>>>>> 28eaf96 (first commit)
}
