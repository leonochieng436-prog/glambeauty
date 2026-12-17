"use client";

import { useEffect, useState } from "react";
import { Grid } from "@/components/ui";
import type { Product } from "@/lib/products";

const storageKey = "glamify-recently-viewed";

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== "object") return false;
  const product = value as Record<string, unknown>;
  return typeof product.slug === "string" &&
    typeof product.name === "string" &&
    typeof product.brand === "string" &&
    typeof product.category === "string" &&
    Number.isSafeInteger(product.price) &&
    Number.isSafeInteger(product.stock) &&
    typeof product.tone === "string" &&
    typeof product.about === "string" &&
    typeof product.use === "string" &&
    (product.image === null || typeof product.image === "string");
}

function isSlugList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(slug =>
    typeof slug === "string" && slug.length <= 180 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  );
}

export function RecentlyViewedProducts({ slug }: { slug: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      let previous: string[];
      try {
        let stored: unknown = [];
        try {
          stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
        } catch {
          stored = [];
        }
        previous = isSlugList(stored) ? stored : [];
        const recent = [slug, ...previous.filter(item => item !== slug)].slice(0, 8);
        localStorage.setItem(storageKey, JSON.stringify(recent));
      } catch {
        setError("Recently viewed products are unavailable because browser storage could not be accessed.");
        return;
      }

      const recentSlugs = previous.filter(item => item !== slug).slice(0, 8);
      if (!recentSlugs.length) return;
      try {
        const response = await fetch(`/api/products/recently-viewed?slugs=${encodeURIComponent(recentSlugs.join(","))}`);
        if (!response.ok) throw new Error("Could not load recently viewed products.");
        const result: unknown = await response.json();
        if (!Array.isArray(result) || !result.every(isProduct)) throw new Error("Recently viewed product data is invalid.");
        if (!cancelled) setProducts(result);
      } catch {
        if (!cancelled) setError("Recently viewed products could not be loaded.");
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [slug]);

  if (products.length === 0 && !error) return null;
  return <section className="product-recent-section">
    <div className="product-section-heading"><p className="eyebrow">YOUR BROWSING</p><h2>Recently viewed</h2></div>
    {products.length > 0 ? <Grid list={products}/> : <p className="product-inline-note">{error}</p>}
  </section>;
}
