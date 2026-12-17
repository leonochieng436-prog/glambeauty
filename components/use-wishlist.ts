"use client";

import { useEffect, useState } from "react";

const storageKey = "glamify-wishlist";

function readWishlist(): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return value && typeof value === "object" && !Array.isArray(value)
      ? value as Record<string, unknown>
      : {};
  } catch {
    return {};
  }
}

export function useWishlist(slug: string) {
  const [wishlisted, setWishlisted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const sync = () => setWishlisted(Boolean(readWishlist()[slug]));
    sync();
    window.addEventListener("glamify-wishlist", sync);
    return () => window.removeEventListener("glamify-wishlist", sync);
  }, [slug]);

  function toggle() {
    const wishlist = readWishlist();
    if (wishlist[slug]) delete wishlist[slug];
    else wishlist[slug] = true;
    try {
      localStorage.setItem(storageKey, JSON.stringify(wishlist));
      setWishlisted(Boolean(wishlist[slug]));
      setError("");
      window.dispatchEvent(new Event("glamify-wishlist"));
      return true;
    } catch {
      setError("Your wishlist could not be saved in this browser. Check your storage settings and try again.");
      return false;
    }
  }

  return { wishlisted, toggle, error };
}
