CREATE TABLE "ProductImage" (
    "productSlug" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "mimeType" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("productSlug")
);

CREATE TABLE "ProductImageUpload" (
    "id" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "mimeType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductImageUpload_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "ProductImage"
ADD CONSTRAINT "ProductImage_productSlug_fkey"
FOREIGN KEY ("productSlug") REFERENCES "Product"("slug")
ON DELETE CASCADE ON UPDATE CASCADE;
