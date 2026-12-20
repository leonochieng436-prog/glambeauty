import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Grid } from "@/components/ui";
import { ProductGallery } from "@/components/product-gallery";
import { ProductInformationTabs } from "@/components/product-information-tabs";
import { ProductPurchasePanel } from "@/components/product-purchase-panel";
import { RecentlyViewedProducts } from "@/components/recently-viewed-products";
<<<<<<< HEAD
import { db } from "@/lib/db";
=======
import { db, safeDatabaseQuery } from "@/lib/db";
>>>>>>> 28eaf96 (first commit)
import { kes } from "@/lib/products";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

const siteUrl = (process.env.SITE_URL || "https://glamifybeauty.co.ke").replace(/\/+$/, "");

async function findProduct(params: Props["params"]) {
  const { slug } = await params;
<<<<<<< HEAD
  return db.product.findFirst({ where: { slug, active: true } });
=======
  return safeDatabaseQuery(() => db.product.findFirst({ where: { slug, active: true } }), null);
>>>>>>> 28eaf96 (first commit)
}

function absoluteUrl(path: string) {
  return new URL(path, `${siteUrl}/`).toString();
}

function safeWhatsApp(value: string | undefined) {
  try {
    const url = new URL(value || "");
    if (url.protocol === "https:") return url.toString();
  } catch {
    return "https://wa.me/254738783355";
  }
  return "https://wa.me/254738783355";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await findProduct(params);
  if (!product) return { title: "Product not found" };

  const galleryImages = Array.isArray(product.galleryImages) ? product.galleryImages : [];
  const title = `${product.name} | ${product.brand}`;
  const description = product.about.trim().slice(0, 160) ||
    `Shop ${product.name} by ${product.brand} in ${product.category} at GlamifyBeauty Kenya.`;
  const image = product.image || galleryImages[0];
  const imageUrl = image ? absoluteUrl(image) : undefined;
  return {
    title,
    description,
    keywords: [product.name, product.brand, product.category, `${product.category} Kenya`, "GlamifyBeauty"],
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: absoluteUrl(`/product/${product.slug}`),
      ...(imageUrl ? { images: [{ url: imageUrl, alt: product.name }] } : {})
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {})
    }
  };
}

function settingNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : fallback;
}

export default async function Page({ params }: Props) {
  const product = await findProduct(params);
  if (!product) notFound();

  const [related, settingRows] = await Promise.all([
<<<<<<< HEAD
    db.product.findMany({
=======
    safeDatabaseQuery(() => db.product.findMany({
>>>>>>> 28eaf96 (first commit)
      where: {
        active: true,
        stock: { gt: 0 },
        slug: { not: product.slug },
        OR: [{ category: product.category }, { brand: product.brand }]
      },
      orderBy: { createdAt: "desc" },
      take: 6
<<<<<<< HEAD
    }),
    db.siteSetting.findMany({ where: { key: { in: ["whatsapp", "deliveryFee", "freeDeliveryThreshold"] } } })
=======
    }), []),
    safeDatabaseQuery(() => db.siteSetting.findMany({ where: { key: { in: ["whatsapp", "deliveryFee", "freeDeliveryThreshold"] } } }), [])
>>>>>>> 28eaf96 (first commit)
  ]);
  const settings = Object.fromEntries(settingRows.map(row => [row.key, row.value]));
  const deliveryFee = settingNumber(settings.deliveryFee, 300);
  const freeDeliveryThreshold = settingNumber(settings.freeDeliveryThreshold, 5000);
  const whatsapp = safeWhatsApp(settings.whatsapp);
  const productUrl = absoluteUrl(`/product/${product.slug}`);
  const galleryImages = Array.isArray(product.galleryImages) ? product.galleryImages : [];
  const images = Array.from(new Set([product.image, ...galleryImages].filter((image): image is string => Boolean(image))));
  const schemaImages = images.map(image => new URL(image, `${siteUrl}/`).toString());
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.about,
    image: schemaImages.length ? schemaImages : undefined,
    sku: product.sku || undefined,
    brand: { "@type": "Brand", name: product.brand },
    category: product.category,
    url: productUrl,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "KES",
      price: String(product.price),
      availability: `https://schema.org/${product.stock > 0 ? "InStock" : "OutOfStock"}`,
      seller: { "@type": "Organization", name: "GlamifyBeauty" }
    }
  };

  return <div className="product-detail-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, "\\u003c") }}/>
    <nav className="product-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Home</Link><span aria-hidden="true">/</span>
      <Link href="/shop">Shop</Link><span aria-hidden="true">/</span>
      <Link href={`/shop?category=${encodeURIComponent(product.category)}`}>{product.category}</Link><span aria-hidden="true">/</span>
      <span aria-current="page">{product.name}</span>
    </nav>

    <section className="product-detail-hero">
      <ProductGallery name={product.name} tone={product.tone} images={images}/>
      <div className="product-detail-copy">
        <p className="product-detail-brand">{product.brand}</p>
        <h1>{product.name}</h1>
        <p className="product-detail-category">{product.category}</p>
        <div className="product-detail-pricing">
          <strong>{kes(product.price)}</strong>
          {product.was !== null && product.was > product.price && <s>{kes(product.was)}</s>}
        </div>
        {product.about && <p className="product-detail-intro">{product.about}</p>}
        <ProductPurchasePanel product={product} whatsapp={whatsapp} productUrl={productUrl}/>
      </div>
    </section>

    <ProductInformationTabs product={product}/>

    {related.length > 0 && <section className="product-related-section">
      <div className="product-section-heading"><p className="eyebrow">CURATED FOR YOU</p><h2>You may also like</h2></div>
      <Grid list={related}/>
    </section>}

    <section className="product-trust-section" aria-label="Shopping benefits">
      <div className="product-section-heading"><p className="eyebrow">SHOP WITH CONFIDENCE</p><h2>The Glamify promise</h2></div>
      <div className="product-trust-grid">
        <article><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3 8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg></span><h3>Authentic products</h3><p>Beauty products sourced for GlamifyBeauty customers.</p></article>
        <article><span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span><h3>Secure shopping</h3><p>Your order is handled through the store’s checkout process.</p></article>
        <article><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 7h11v11H3zM14 11h4l3 3v4h-7z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/></svg></span><h3>Kenya delivery</h3><p>Delivery is available to supported locations across Kenya.</p></article>
        <article><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 13v-2a8 8 0 0 1 16 0v2"/><path d="M4 13h3v6H6a2 2 0 0 1-2-2v-4ZM20 13h-3v6h1a2 2 0 0 0 2-2v-4ZM17 19c-.8 1.3-2.2 2-4 2"/></svg></span><h3>Customer support</h3><p>Contact our team for product and order assistance.</p></article>
      </div>
    </section>

    <section className="product-delivery-section" aria-label="Delivery information">
      <div>
        <p className="eyebrow">DELIVERY IN KENYA</p>
        <h2>Beauty, delivered with care.</h2>
        <p>Delivery is available to supported destinations in Nairobi and other locations across Kenya. Confirm that your address is serviceable during checkout.</p>
        <p>{freeDeliveryThreshold === 0
          ? "All eligible orders receive free delivery under the current checkout settings."
          : `The configured delivery fee is ${kes(deliveryFee)}. It is waived when your product subtotal reaches ${kes(freeDeliveryThreshold)}.`}</p>
        <p>Delivery estimates vary by destination and courier availability; they are not guaranteed.</p>
        <Link href="/shipping-policy">Read delivery information <span aria-hidden="true">→</span></Link>
      </div>
      <div className="product-delivery-note">
        <span aria-hidden="true">✦</span>
        <p>Need help choosing a product or confirming delivery coverage?</p>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer">Chat with our team <span aria-hidden="true">↗</span></a>
      </div>
    </section>

    <RecentlyViewedProducts slug={product.slug}/>
  </div>;
}
