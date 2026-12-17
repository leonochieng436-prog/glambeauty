"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/use-wishlist";
import { kes } from "@/lib/products";

type Props = {
  product: {
    slug: string;
    name: string;
    brand: string;
    category: string;
    sku: string | null;
    price: number;
    was: number | null;
    stock: number;
    lowStockThreshold: number;
  };
  whatsapp: string;
  productUrl: string;
};

export function ProductPurchasePanel({ product, whatsapp, productUrl }: Props) {
  const router = useRouter();
  const { items, ready, set } = useCart();
  const { wishlisted, toggle, error: wishlistError } = useWishlist(product.slug);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const currentQuantity = items[product.slug]?.qty ?? 0;
  const available = Math.max(0, product.stock - currentQuantity);
  const discount = product.was !== null && product.was > product.price
    ? Math.round((1 - product.price / product.was) * 100)
    : 0;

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
    if (buyNow) router.push("/checkout");
  }

  function whatsappOrderUrl() {
    const url = new URL(whatsapp || "https://wa.me/254738783355");
    const text = [
      "Hello GlamifyBeauty, I would like to order:",
      `Product: ${product.name}`,
      `Quantity: ${quantity}`,
      `Unit price: ${kes(product.price)}`,
      `Product URL: ${productUrl}`
    ].join("\n");
    url.searchParams.set("text", text);
    return url.toString();
  }

  return <section className="product-purchase-panel" aria-label="Purchase options">
    {product.stock > 0 ? <p className={`product-detail-stock${product.stock <= product.lowStockThreshold ? " is-low" : ""}`}>
      <span aria-hidden="true"/> {product.stock <= product.lowStockThreshold ? `Only ${product.stock} left` : "In stock"}
    </p> : <p className="product-detail-stock is-out">Currently unavailable</p>}
    {product.sku && <p className="product-sku">SKU <span>{product.sku}</span></p>}
    <div className="product-quantity-row">
      <span>Quantity</span>
      <div className="product-quantity-control" aria-label="Select quantity">
        <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1 || available === 0}
          onClick={() => setQuantity(value => Math.max(1, value - 1))}>−</button>
        <output aria-live="polite">{quantity}</output>
        <button type="button" aria-label="Increase quantity" disabled={quantity >= available}
          onClick={() => setQuantity(value => Math.min(available, value + 1))}>+</button>
      </div>
    </div>
    {available === 0 && product.stock > 0 && <p className="product-inline-note">Your bag already contains all available stock.</p>}
    {discount > 0 && <p className="product-savings">{discount}% off</p>}
    <div className="product-purchase-buttons">
      <button type="button" className="product-add-button" disabled={!ready || available === 0}
        onClick={() => addToBag()}>{!ready ? "Loading bag…" : available === 0 ? "Maximum in bag" : "Add to bag"}</button>
      <button type="button" className="product-buy-button" disabled={!ready || available === 0}
        onClick={() => addToBag(true)}>Buy now</button>
    </div>
    <div className="product-secondary-actions">
      <button type="button" className={`product-wishlist-button${wishlisted ? " is-active" : ""}`}
        aria-pressed={wishlisted} onClick={() => toggle()}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>
        </svg>
        {wishlisted ? "Saved to wishlist" : "Add to wishlist"}
      </button>
      <a className="product-whatsapp-button" href={whatsappOrderUrl()} target="_blank" rel="noopener noreferrer">
        Order on WhatsApp <span aria-hidden="true">↗</span>
      </a>
    </div>
    <p className="product-order-total">Selected items <strong>{kes(product.price * quantity)}</strong></p>
    <div className="product-purchase-feedback" aria-live="polite">
      {message && <p className="is-success">{message}</p>}
      {error && <p className="is-error">{error}</p>}
      {wishlistError && <p className="is-error">{wishlistError}</p>}
    </div>
  </section>;
}
