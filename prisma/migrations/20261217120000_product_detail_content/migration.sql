ALTER TABLE "Product"
ADD COLUMN "ingredients" TEXT,
ADD COLUMN "size" TEXT,
ADD COLUMN "specifications" TEXT,
ADD COLUMN "galleryImages" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
