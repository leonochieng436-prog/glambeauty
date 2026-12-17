"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/use-wishlist";
import { kes, type Product } from "@/lib/products";

export function ProductQuickView({ product, onClose }: { product: Product; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { items, ready, set } = useCart();
  const { wishlisted, toggle, error: wishlistError } = useWishlist(product.slug);
  const [mounted, setMounted] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const currentQuantity = items[product.slug]?.qty ?? 0;
  const available = Math.max(0, product.stock - currentQuantity);
  const lowStockThreshold = product.lowStockThreshold ?? 5;
  const galleryImages = Array.isArray(product.galleryImages) ? product.galleryImages : [];
  const images = Array.from(new Set([product.image, ...galleryImages].filter((image): image is string => Boolean(image))));
  const image = images[activeImage];
  const imageAvailable = Boolean(image && !failedImages.has(image));
  const discount = product.was && product.was > product.price
    ? Math.round((1 - product.price / product.was) * 100)
    : 0;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [mounted, onClose]);

  function addToBag(buyNow = false) {
    if (!ready) {
      setError("Your bag is still loading. Please try again in a moment.");
      return;
    }
    if (available < 1 || quantity > available) {
      setError("The selected quantity exceeds the available stock.");
      return;
    }
    set(product.slug, {
      qty: currentQuantity + quantity,
      name: product.name,
      price: product.price,
      stock: product.stock
    });
    setError("");
    setMessage(`${quantity} ${quantity === 1 ? "item" : "items"} added to your bag.`);
    if (buyNow) {
      onClose();
      router.push("/checkout");
    }
  }

  function markImageFailed(src: string) {
    setFailedImages(current => new Set(current).add(src));
  }

  if (!mounted) return null;
  return createPortal(<div className="quick-view-backdrop" onMouseDown={event => {
    if (event.target === event.currentTarget) onClose();
  }}>
    <section ref={dialogRef} className="quick-view-modal" role="dialog" aria-modal="true"
      aria-labelledby="quick-view-title" aria-describedby={product.about ? "quick-view-description" : undefined}>
      <button ref={closeRef} type="button" className="quick-view-close" onClick={onClose} aria-label="Close quick view">×</button>
      <div className="quick-view-image">
        <div className="quick-view-photo">
          {imageAvailable ? <Image key={image} src={image} alt={product.name} fill sizes="(max-width: 760px) 90vw, 40vw"
            onError={() => markImageFailed(image)}/> :
            <div className="quick-view-fallback" role="img" aria-label={`${product.name} product image unavailable`}>
              <span style={{ background: product.tone }}/>
              <p>Product photo coming soon</p>
            </div>}
        </div>
        {images.length > 1 && <div className="quick-view-thumbnails" aria-label="Product images">
          {images.map((src, index) => <button key={`${src}-${index}`} type="button"
            className={index === activeImage ? "is-active" : ""} aria-label={`Show product image ${index + 1}`}
            aria-pressed={index === activeImage} onClick={() => setActiveImage(index)}>
            {failedImages.has(src) ? <span style={{ background: product.tone }}/> :
              <Image src={src} alt="" width={64} height={64} sizes="64px" onError={() => markImageFailed(src)}/>}
          </button>)}
        </div>}
      </div>
      <div className="quick-view-copy">
        {product.brand && <p className="product-brand">{product.brand}</p>}
        <h2 id="quick-view-title">{product.name}</h2>
        <p className="quick-view-category">{product.category}</p>
        <div className="quick-view-pricing">
          <strong>{kes(product.price)}</strong>
          {product.was && product.was > product.price && <s>{kes(product.was)}</s>}
          {discount > 0 && <span>{discount}% off</span>}
        </div>
        {product.about && <p id="quick-view-description" className="quick-view-description">{product.about}</p>}
        <p className={`quick-view-stock${product.stock <= 0 ? " is-out" : product.stock <= lowStockThreshold ? " is-low" : ""}`}>
          <span aria-hidden="true"/> {product.stock <= 0 ? "Currently unavailable" :
            product.stock <= lowStockThreshold ? `Only ${product.stock} left` : "In stock"}
        </p>
        {product.stock > 0 && <>
          <div className="quick-view-quantity">
            <span>Quantity</span>
            <div className="product-quantity-control" aria-label="Select quantity">
              <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1 || available === 0}
                onClick={() => setQuantity(value => Math.max(1, value - 1))}>−</button>
              <output aria-live="polite">{quantity}</output>
              <button type="button" aria-label="Increase quantity" disabled={quantity >= available}
                onClick={() => setQuantity(value => Math.min(available, value + 1))}>+</button>
            </div>
          </div>
          {available === 0 && <p className="product-inline-note">Your bag already contains all available stock.</p>}
          <div className="quick-view-actions">
            <button type="button" className="product-add-button" disabled={!ready || available === 0}
              onClick={() => addToBag()}>{!ready ? "Loading bag…" : available === 0 ? "Maximum in bag" : "Add to bag"}</button>
            <button type="button" className="product-buy-button" disabled={!ready || available === 0}
              onClick={() => addToBag(true)}>Buy now</button>
          </div>
        </>}
        <button type="button" className={`quick-view-wishlist${wishlisted ? " is-active" : ""}`}
          aria-pressed={wishlisted} onClick={() => toggle()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>
          </svg>
          {wishlisted ? "Saved to wishlist" : "Add to wishlist"}
        </button>
        <Link href={`/product/${product.slug}`} className="quick-view-details-link" onClick={onClose}>
          View full product details <span aria-hidden="true">→</span>
        </Link>
        <div className="quick-view-feedback" aria-live="polite">
          {message && <p className="is-success">{message}</p>}
          {error && <p className="is-error">{error}</p>}
          {wishlistError && <p className="is-error">{wishlistError}</p>}
        </div>
      </div>
    </section>
  </div>, document.body);
}
