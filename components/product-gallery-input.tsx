"use client";

import Image from "next/image";
import { useState } from "react";

type Props = { images: string[] };

export function ProductGalleryInput({ images: initialImages }: Props) {
  const [images, setImages] = useState(initialImages);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function upload(files: FileList | null) {
    const selected = Array.from(files ?? []);
    if (!selected.length) return;
    if (images.length + selected.length > 8) {
      setMessage("A product can have up to 8 additional gallery images.");
      return;
    }

    setUploading(true);
    setMessage("");
    try {
      for (const file of selected) {
        const form = new FormData();
        form.set("image", file);
        form.set("folder", "products");
        const response = await fetch("/api/admin/image-uploads", { method: "POST", body: form });
        const result = await response.json() as { secureUrl?: string; error?: string };
        const secureUrl = result.secureUrl;
        if (!response.ok || !secureUrl) throw new Error(result.error || "Image upload failed.");
        setImages(current => current.includes(secureUrl) ? current : [...current, secureUrl]);
      }
      setMessage("Gallery images uploaded to Cloudinary. Save the product to apply them.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return <div className="admin-image-input admin-wide product-gallery-input">
    <label htmlFor="product-gallery-urls">Additional gallery image URLs (one HTTPS URL per line)</label>
    <textarea id="product-gallery-urls" className="field" rows={4} value={images.join("\n")} disabled={uploading}
      onChange={event => {
        setImages(Array.from(new Set(event.target.value.split(/\r?\n/).map(url => url.trim()).filter(Boolean))));
        setMessage("");
      }}/>
    <input type="hidden" name="galleryImages" value={JSON.stringify(images)}/>
    <label>Or upload additional images to Cloudinary (JPEG, PNG or WebP; up to 3 MB each)
      <input className="field" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading}
        onChange={event => {
          const files = event.currentTarget.files;
          event.currentTarget.value = "";
          void upload(files);
        }}/>
    </label>
    {images.length > 0 && <div className="product-gallery-input-previews">
      {images.map((image, index) => <div key={`${image}-${index}`}>
        <Image src={image} alt={`Gallery image ${index + 1}`} width={90} height={90} unoptimized/>
        <button type="button" className="admin-secondary" disabled={uploading}
          onClick={() => setImages(current => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
      </div>)}
    </div>}
    <span role="status" aria-live="polite">{uploading ? "Uploading gallery images to Cloudinary…" : message}</span>
  </div>;
}
