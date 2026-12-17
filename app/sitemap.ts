import type { MetadataRoute } from "next";
import { journalPosts } from "@/lib/journal";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = (process.env.SITE_URL || "https://glamifybeauty.co.ke").replace(/\/+$/, "");
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/journal`, changeFrequency: "weekly", priority: 0.7 },
    ...journalPosts.map((post) => ({
      url: `${siteUrl}/journal/${post.slug}`,
      lastModified: post.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6
    }))
  ];
}
