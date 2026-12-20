import type { MetadataRoute } from "next";
import { journalPosts } from "@/lib/journal";
<<<<<<< HEAD
import { db } from "@/lib/db";
=======
import { db, safeDatabaseQuery } from "@/lib/db";
>>>>>>> 28eaf96 (first commit)

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.SITE_URL || "https://glamifybeauty.co.ke").replace(/\/+$/, "");
<<<<<<< HEAD
  const products = await db.product.findMany({
    where: { active: true },
    select: { slug: true, createdAt: true },
    orderBy: { createdAt: "desc" }
  });
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/journal`, changeFrequency: "weekly", priority: 0.7 },
=======
  const products = await safeDatabaseQuery(() => db.product.findMany({
    where: { active: true },
    select: { slug: true, createdAt: true },
    orderBy: { createdAt: "desc" }
  }), []);
  const legalPages = await safeDatabaseQuery(() => db.legalDocument.findMany({
    where: { status: "published" },
    select: { slug: true, updatedAt: true }
  }), []);
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/journal`, changeFrequency: "weekly", priority: 0.7 },
    ...legalPages.map((page) => ({
      url: `${siteUrl}/${page.slug}`,
      lastModified: page.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5
    })),
>>>>>>> 28eaf96 (first commit)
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
