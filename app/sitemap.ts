import type { MetadataRoute } from "next";
import { journalPosts } from "@/lib/journal";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.SITE_URL || "https://glamifybeauty.co.ke").replace(/\/+$/, "");
  const products = await db.product.findMany({
    where: { active: true },
    select: { slug: true, createdAt: true },
    orderBy: { createdAt: "desc" }
  });
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/journal`, changeFrequency: "weekly", priority: 0.7 },
    ...journalPosts.map((post) => ({
      url: `${siteUrl}/journal/${post.slug}`,
      lastModified: post.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6
    })),
    ...products.map(product => ({
      url: `${siteUrl}/product/${product.slug}`,
      lastModified: product.createdAt,
      changeFrequency: "weekly" as const,
      priority: 0.7
    }))
  ];
}
