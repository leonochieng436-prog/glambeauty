import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (process.env.SITE_URL || "https://glamifybeauty.co.ke").replace(/\/+$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/checkout/", "/order/", "/newsletter/"]
      }
    ],
    sitemap: `${siteUrl}/sitemap.xml`
  };
}
