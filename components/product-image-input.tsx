"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function ProductImageInput({ image }: { image?: string | null }) {
  const [imageUrl, setImageUrl] = useState(image ?? "");
  const [uploadId, setUploadId] = useState("");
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
    setUploadId("");
    setPreview(URL.createObjectURL(file));
    try {
      const form = new FormData();
      form.set("image", file);
      const response = await fetch("/api/admin/product-image-uploads", { method: "POST", body: form });
      const result = await response.json() as { uploadId?: string; error?: string };
      if (!response.ok || !result.uploadId) throw new Error(result.error || "Image upload failed.");
      setUploadId(result.uploadId);
      setMessage("Image uploaded. Save the product to apply it.");
    } catch (error) {
      setPreview(imageUrl);
      setMessage(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return <div className="admin-image-input admin-wide">
    <label>Product image URL (HTTPS)
      <input className="field" name="image" type="text" value={imageUrl} placeholder="https://example.com/image.jpg" onChange={event => {
        setImageUrl(event.target.value);
        setPreview(event.target.value);
        setUploadId("");
        setMessage("");
      }}/>
    </label>
    <label>Or upload from your device (JPEG, PNG or WebP; up to 3 MB)
      <input className="field" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading}
        onChange={event => { void upload(event.target.files?.[0]); }}/>
    </label>
    <input type="hidden" name="imageUploadId" value={uploadId}/>
    {preview && <Image src={preview} alt="Product image preview" width={120} height={150} unoptimized className="admin-image-preview"/>}
    <span role="status" aria-live="polite">{uploading ? "Uploading image…" : message}</span>
  </div>;
}
