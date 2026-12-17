"use client";

import { useState } from "react";

type ProductDetails = {
  name: string;
  brand: string;
  category: string;
  sku: string | null;
  size: string | null;
  stock: number;
  about: string;
  use: string;
  ingredients: string | null;
  specifications: string | null;
};

const tabs = ["Description", "Ingredients", "How to use", "Product details", "Reviews"] as const;
type Tab = typeof tabs[number];

function TextBlocks({ value }: { value: string }) {
  return <div className="product-copy-blocks">
    {value.split(/\n{2,}/).map(block => block.trim()).filter(Boolean).map((block, index) =>
      <p key={`${index}-${block.slice(0, 20)}`}>{block}</p>)}
  </div>;
}

function UseInstructions({ value }: { value: string }) {
  const lines = value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const numbered = lines.length > 0 && lines.every(line => /^\d+[.)]\s+/.test(line));
  const bulleted = lines.length > 0 && lines.every(line => /^[-*•]\s+/.test(line));
  if (numbered) return <ol>{lines.map((line, index) => <li key={index}>{line.replace(/^\d+[.)]\s+/, "")}</li>)}</ol>;
  if (bulleted) return <ul>{lines.map((line, index) => <li key={index}>{line.replace(/^[-*•]\s+/, "")}</li>)}</ul>;
  return <TextBlocks value={value}/>;
}

export function ProductInformationTabs({ product }: { product: ProductDetails }) {
  const [active, setActive] = useState<Tab>("Description");
  const activeIndex = tabs.indexOf(active);

  return <section className="product-details-section" aria-label="Product information">
    <div className="product-tabs" role="tablist" aria-label={`${product.name} information`}>
      {tabs.map((tab, index) => <button key={tab} type="button" role="tab" id={`product-tab-${index}`}
        aria-controls="product-tab-panel" aria-selected={active === tab} tabIndex={active === tab ? 0 : -1}
        onClick={() => setActive(tab)} onKeyDown={event => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            const direction = event.key === "ArrowRight" ? 1 : -1;
            const nextIndex = (index + direction + tabs.length) % tabs.length;
            setActive(tabs[nextIndex]);
            document.getElementById(`product-tab-${nextIndex}`)?.focus();
          }
        }}>{tab}</button>)}
    </div>
    <div className="product-tab-panel" role="tabpanel" id="product-tab-panel" aria-labelledby={`product-tab-${activeIndex}`} tabIndex={0}>
      {active === "Description" && (product.about ? <TextBlocks value={product.about}/> : <p>A product description has not been provided.</p>)}
      {active === "Ingredients" && (product.ingredients
        ? <p className="product-preserved-text">{product.ingredients}</p>
        : <p>Manufacturer ingredient information has not been provided for this product.</p>)}
      {active === "How to use" && (product.use
        ? <UseInstructions value={product.use}/>
        : <p>Usage instructions have not been provided for this product.</p>)}
      {active === "Product details" && <div className="product-detail-table">
        <div><span>Brand</span><strong>{product.brand}</strong></div>
        <div><span>Category</span><strong>{product.category}</strong></div>
        {product.sku && <div><span>SKU</span><strong>{product.sku}</strong></div>}
        {product.size && <div><span>Size or volume</span><strong>{product.size}</strong></div>}
        <div><span>Availability</span><strong>{product.stock > 0 ? "In stock" : "Currently unavailable"}</strong></div>
        {product.specifications && <div className="product-specifications"><span>Specifications</span><p className="product-preserved-text">{product.specifications}</p></div>}
      </div>}
      {active === "Reviews" && <div className="product-reviews-unavailable">
        <h3>Verified reviews</h3>
        <p>Customer reviews are not available for this product yet. We do not have a verified customer review submission system on the store.</p>
      </div>}
    </div>
  </section>;
}
