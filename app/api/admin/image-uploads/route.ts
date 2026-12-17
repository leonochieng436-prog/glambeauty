import { isAdmin } from "@/lib/auth";
import { isCloudinaryConfigured, uploadImageToCloudinary } from "@/lib/cloudinary";

export const runtime = "nodejs";

const maxImageSize = 3 * 1024 * 1024;
const signatures: Record<string, (bytes: Uint8Array) => boolean> = {
  "image/jpeg": bytes => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  "image/png": bytes => bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a,
  "image/webp": bytes => bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
};

export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!isCloudinaryConfigured()) {
    return Response.json({ error: "Cloudinary storage is not configured on the server." }, { status: 503 });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxImageSize + 128 * 1024) {
    return Response.json({ error: "Image must be 3 MB or smaller." }, { status: 413 });
  }

  const form = await request.formData();
  const file = form.get("image");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (file.size > maxImageSize) {
    return Response.json({ error: "Image must be 3 MB or smaller." }, { status: 413 });
  }
  if (!Object.hasOwn(signatures, file.type)) {
    return Response.json({ error: "Use a JPEG, PNG or WebP image." }, { status: 415 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!signatures[file.type](bytes)) {
    return Response.json({ error: "The image contents do not match its file type." }, { status: 415 });
  }

  const requestedFolder = form.get("folder");
  if (requestedFolder !== "products" && requestedFolder !== "storefront") {
    return Response.json({ error: "Choose a valid image destination." }, { status: 400 });
  }
  const folder = requestedFolder === "products" ? "glamifybeauty/products" : "glamifybeauty/storefront";
  try {
    const uploaded = await uploadImageToCloudinary(bytes, folder);
    if (!uploaded.secure_url) {
      throw new Error("Cloudinary did not return a secure image URL.");
    }
    return Response.json({ secureUrl: uploaded.secure_url }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Cloudinary image upload failed:", error);
    return Response.json({ error: "Cloudinary could not store this image. Check the server configuration and try again." }, { status: 502 });
  }
}
