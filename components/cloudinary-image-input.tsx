"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Props = {
  name: string;
  label: string;
  image?: string | null;
  folder: "products" | "storefront";
};

export function CloudinaryImageInput({ name, label, image, folder }: Props) {
  const [imageUrl, setImageUrl] = useState(image ?? "");
  const [preview, setPreview] = useState(image ?? "");
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => () => {
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
  }, [preview]);

  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    setMessage("");
    setPreview(URL.createObjectURL(file));
    try {
      const form = new FormData();
      form.set("image", file);
      form.set("folder", folder);
      const response = await fetch("/api/admin/image-uploads", { method: "POST", body: form });
      const result = await response.json() as { secureUrl?: string; error?: string };
      if (!response.ok || !result.secureUrl) throw new Error(result.error || "Image upload failed.");
      setImageUrl(result.secureUrl);
      setPreview(result.secureUrl);
      setMessage("Image uploaded to Cloudinary. Save to apply it.");
    } catch (error) {
      setPreview(imageUrl);
      setMessage(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return <div className="admin-image-input admin-wide">
    <label>{label}
      <input className="field" name={name} type="text" value={imageUrl} placeholder="https://res.cloudinary.com/…" onChange={event => {
        setImageUrl(event.target.value);
        setPreview(event.target.value);
        setMessage("");
      }}/>
    </label>
    <label>Or upload from your device (JPEG, PNG or WebP; up to 3 MB)
      <input className="field" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading}
        onChange={event => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          void upload(file);
        }}/>
    </label>
    {preview && <Image src={preview} alt="Image preview" width={120} height={150} unoptimized className="admin-image-preview"/>}
    <span role="status" aria-live="polite">{uploading ? "Uploading image to Cloudinary…" : message}</span>
  </div>;
}
