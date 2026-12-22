import { Prisma } from "@prisma/client";
import { readSheet, type CellValue } from "read-excel-file/node";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

type CsvRecord = { line: number; cells: string[] };
type ImportedProduct = {
  slug: string;
  sku: string | null;
  name: string;
  brand: string;
  category: string;
  subcategory?: string | null;
  price: number;
  was: number | null;
  costPrice: number | null;
  stock: number;
  lowStockThreshold: number;
  image: string | null;
  about: string;
  use: string;
  ingredients?: string | null;
  size?: string | null;
  specifications?: string | null;
  galleryImages?: string[];
  isNew: boolean;
  best: boolean;
  active: boolean;
  line: number;
};

const maxFileSize = 2 * 1024 * 1024;
const allowedHeaders = new Set([
  "slug", "sku", "name", "brand", "category", "subcategory", "price", "was", "costprice",
  "stock", "lowstockthreshold", "image", "about", "use", "ingredients", "size",
  "specifications", "galleryimages", "isnew", "best", "active"
]);

function parseCsv(input: string): CsvRecord[] {
  const rows: CsvRecord[] = [];
  let cells: string[] = [];
  let field = "";
  let quoted = false;
  let afterQuote = false;
  let line = 1;
  let rowLine = 1;
  const source = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;

  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (quoted) {
      if (character === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index++;
        } else {
          quoted = false;
          afterQuote = true;
        }
      } else if (character === "\r" || character === "\n") {
        if (character === "\r" && source[index + 1] === "\n") index++;
        field += "\n";
        line++;
      } else {
        field += character;
      }
    } else if (character === '"') {
      if (field || afterQuote) throw new Error(`Unexpected quote on line ${line}.`);
      quoted = true;
    } else if (character === ",") {
      cells.push(field);
      field = "";
      afterQuote = false;
    } else if (character === "\r" || character === "\n") {
      if (character === "\r" && source[index + 1] === "\n") index++;
      cells.push(field);
      if (cells.some(cell => cell.trim())) rows.push({ line: rowLine, cells });
      cells = [];
      field = "";
      afterQuote = false;
      line++;
      rowLine = line;
    } else {
      if (afterQuote) throw new Error(`Unexpected character after a quoted field on line ${line}.`);
      field += character;
    }
  }
  if (quoted) throw new Error(`Unclosed quoted field on line ${rowLine}.`);
  cells.push(field);
  if (cells.some(cell => cell.trim())) rows.push({ line: rowLine, cells });
  return rows;
}

function excelCellToString(value: CellValue | null): string {
  if (value === null) return "";
  return value instanceof Date ? value.toISOString() : String(value);
}

async function parseExcel(input: ArrayBuffer): Promise<CsvRecord[]> {
  const worksheetRows = await readSheet(input);
  const rows: CsvRecord[] = [];
  worksheetRows.forEach((row, index) => {
    const cells = row.map(excelCellToString);
    if (cells.some(cell => cell.trim())) rows.push({ line: index + 1, cells });
  });
  return rows;
}

function parseInteger(value: string, field: string, minimum: number): number {
  if (!/^\d+$/.test(value.trim())) throw new Error(`${field} must be a whole number.`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < minimum) throw new Error(`${field} must be at least ${minimum}.`);
  return parsed;
}

function parseOptionalInteger(value: string, field: string): number | null {
  return value.trim() ? parseInteger(value, field, 0) : null;
}

function parseBoolean(value: string, field: string, fallback: boolean): boolean {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return fallback;
  if (normalized === "true" || normalized === "1") return true;
  if (normalized === "false" || normalized === "0") return false;
  throw new Error(`${field} must be true or false.`);
}

function makeSlug(value: string): string {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function validateImage(value: string, slug: string): string | null {
  const image = value.trim();
  if (!image) return null;
  if (image.startsWith("/api/product-images/")) {
    const localImage = image.match(/^\/api\/product-images\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\?v=[a-z0-9]+)?$/);
    if (!localImage || localImage[1] !== slug) throw new Error("Uploaded images must belong to this product.");
    return image;
  }
  let url: URL;
  try {
    url = new URL(image);
  } catch {
    throw new Error("Image must be an HTTPS URL from Unsplash or Cloudinary.");
  }
  if (url.protocol !== "https:" || !(url.hostname === "images.unsplash.com" || url.hostname.endsWith(".cloudinary.com"))) {
    throw new Error("Image must be an HTTPS URL from Unsplash or Cloudinary.");
  }
  return image;
}

function validateRow(record: CsvRecord, headers: Map<string, number>): ImportedProduct {
  const value = (key: string) => record.cells[headers.get(key)!]?.trim() ?? "";
  const optionalText = (key: string, maximum: number) => {
    if (!headers.has(key)) return undefined;
    const content=value(key);
    if (content.length>maximum) throw new Error(`${key} must be ${maximum} characters or fewer.`);
    return content||null;
  };
  const name = value("name");
  const brand = value("brand");
  const category = value("category");
  const subcategory = headers.has("subcategory") ? value("subcategory") : null;
  const subcategoryProvided = headers.has("subcategory");
  if (!name || name.length > 160) throw new Error("Name is required and must be 160 characters or fewer.");
  if (!brand || brand.length > 100) throw new Error("Brand is required and must be 100 characters or fewer.");
  if (!category || category.length > 80) throw new Error("Category is required and must be 80 characters or fewer.");
  if (subcategory && subcategory.length > 80) throw new Error("Subcategory must be 80 characters or fewer.");

  const slugInput = value("slug");
  const slug = slugInput || makeSlug(name);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 180) {
    throw new Error("Slug may contain lowercase letters, numbers and single hyphens only.");
  }
  const price = parseInteger(value("price"), "Price", 1);
  const was = parseOptionalInteger(value("was"), "Previous price");
  if (was !== null && was <= price) throw new Error("Previous price must exceed the selling price.");
  const sku = value("sku") || null;
  if (sku && sku.length > 80) throw new Error("SKU must be 80 characters or fewer.");
  const about = value("about");
  const use = value("use");
  if (about.length > 2000 || use.length > 2000) throw new Error("Descriptions must be 2,000 characters or fewer.");

  let galleryImages: string[] | undefined;
  if (headers.has("galleryimages")) {
    try {
      const parsed: unknown=JSON.parse(value("galleryimages")||"[]");
      if (!Array.isArray(parsed)||!parsed.every((image):image is string=>typeof image==="string")) throw new Error();
      galleryImages=Array.from(new Set(parsed.map(image=>image.trim()).filter(Boolean)));
    } catch {
      throw new Error("Gallery images must be a JSON array of image URLs.");
    }
    if (galleryImages.length>8) throw new Error("A product can have up to 8 additional gallery images.");
    galleryImages=galleryImages.map(image=>{
      const valid=validateImage(image,slug);
      if (!valid||valid.startsWith("/api/product-images/")) throw new Error("Gallery images must use HTTPS URLs from Unsplash or Cloudinary.");
      return valid;
    });
  }
  return {
    slug, sku, name, brand, category,
    ...(subcategoryProvided ? { subcategory: subcategory || null } : {}),
    price, was,
    costPrice: parseOptionalInteger(value("costprice"), "Cost price"),
    stock: parseInteger(value("stock"), "Stock", 0),
    lowStockThreshold: value("lowstockthreshold") ? parseInteger(value("lowstockthreshold"), "Low-stock threshold", 0) : 5,
    image: validateImage(value("image"), slug),
    about, use,
    ...(headers.has("ingredients")?{ingredients:optionalText("ingredients",8000)??null}:{}),
    ...(headers.has("size")?{size:optionalText("size",120)??null}:{}),
    ...(headers.has("specifications")?{specifications:optionalText("specifications",5000)??null}:{}),
    ...(galleryImages!==undefined?{galleryImages}:{}),
    isNew: parseBoolean(value("isnew"), "New arrival", false),
    best: parseBoolean(value("best"), "Bestseller", false),
    active: parseBoolean(value("active"), "Published", true),
    line: record.line
  };
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxFileSize + 128 * 1024) {
    return Response.json({ error: "CSV or Excel file must be 2 MB or smaller." }, { status: 413 });
  }
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Choose a .csv or .xlsx file." }, { status: 400 });
  }
  const filename = file.name.toLowerCase();
  const isCsv = filename.endsWith(".csv");
  const isExcel = filename.endsWith(".xlsx");
  if (!isCsv && !isExcel) return Response.json({ error: "Choose a .csv or .xlsx file." }, { status: 400 });
  if (file.size === 0 || file.size > maxFileSize) {
    return Response.json({ error: "CSV or Excel file must be between 1 byte and 2 MB." }, { status: 413 });
  }

  let records: CsvRecord[];
  try {
    records = isCsv ? parseCsv(await file.text()) : await parseExcel(await file.arrayBuffer());
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "The file format is invalid." }, { status: 400 });
  }
  if (records.length < 2) return Response.json({ error: "CSV must include a header and at least one product row." }, { status: 400 });
  if (records.length > 501) return Response.json({ error: "Import a maximum of 500 products at a time." }, { status: 400 });

  const headerCells = records[0].cells.map(header => header.trim().toLowerCase());
  if (headerCells.some(header => !header || !allowedHeaders.has(header))) {
    return Response.json({ error: "The CSV contains a blank or unsupported column. Download the template for the supported columns." }, { status: 400 });
  }
  if (new Set(headerCells).size !== headerCells.length) {
    return Response.json({ error: "CSV column names must be unique." }, { status: 400 });
  }
  const headers = new Map(headerCells.map((header, index) => [header, index]));
  for (const required of ["name", "brand", "category", "price", "stock"]) {
    if (!headers.has(required)) return Response.json({ error: `Required CSV column missing: ${required}.` }, { status: 400 });
  }

  const seenSlugs = new Set<string>();
  const seenSkus = new Set<string>();
  const valid: ImportedProduct[] = [];
  const errors: string[] = [];
  for (const record of records.slice(1)) {
    if (record.cells.length > headerCells.length && record.cells.slice(headerCells.length).some(cell => cell.trim())) {
      errors.push(`Line ${record.line}: contains more fields than the CSV header.`);
      continue;
    }
    try {
      const product = validateRow(record, headers);
      if (seenSlugs.has(product.slug)) throw new Error("Duplicate product slug in this file.");
      if (product.sku && seenSkus.has(product.sku)) throw new Error("Duplicate SKU in this file.");
      if (product.image?.startsWith("/api/product-images/")) {
        const existingImage = await db.productImage.findUnique({ where: { productSlug: product.slug }, select: { productSlug: true } });
        if (!existingImage) throw new Error("Uploaded image was not found for this product.");
      }
      seenSlugs.add(product.slug);
      if (product.sku) seenSkus.add(product.sku);
      valid.push(product);
    } catch (error) {
      errors.push(`Line ${record.line}: ${error instanceof Error ? error.message : "Invalid product row."}`);
    }
  }

  let imported = 0;
  for (const product of valid) {
    try {
      await db.$transaction(async tx => {
        const previous = await tx.product.findUnique({ where: { slug: product.slug } });
        const saved = await tx.product.upsert({
          where: { slug: product.slug },
          create: {
            slug: product.slug, sku: product.sku, name: product.name, brand: product.brand, category: product.category,
            ...(product.subcategory !== undefined ? { subcategory: product.subcategory } : {}),
            price: product.price, was: product.was, costPrice: product.costPrice, stock: product.stock,
            lowStockThreshold: product.lowStockThreshold, image: product.image, about: product.about, use: product.use,
            ingredients: product.ingredients ?? null, size: product.size ?? null,
            specifications: product.specifications ?? null, galleryImages: product.galleryImages ?? [],
            isNew: product.isNew, best: product.best, active: product.active
          },
          update: {
            sku: product.sku, name: product.name, brand: product.brand, category: product.category,
            ...(product.subcategory !== undefined ? { subcategory: product.subcategory } : {}),
            price: product.price, was: product.was, costPrice: product.costPrice, stock: product.stock,
            lowStockThreshold: product.lowStockThreshold, image: product.image, about: product.about, use: product.use,
            ...(product.ingredients !== undefined ? { ingredients: product.ingredients } : {}),
            ...(product.size !== undefined ? { size: product.size } : {}),
            ...(product.specifications !== undefined ? { specifications: product.specifications } : {}),
            ...(product.galleryImages !== undefined ? { galleryImages: product.galleryImages } : {}),
            isNew: product.isNew, best: product.best, active: product.active
          }
        });
        if (!product.image?.startsWith("/api/product-images/")) {
          await tx.productImage.deleteMany({ where: { productSlug: product.slug } });
        }
        if ((!previous && saved.stock > 0) || (previous && previous.stock !== saved.stock)) {
          await tx.inventoryMovement.create({ data: {
            productSlug: product.slug, productName: saved.name, previous: previous?.stock ?? 0,
            change: saved.stock - (previous?.stock ?? 0), next: saved.stock,
            reason: previous ? "CSV product import stock adjustment" : "Initial stock from CSV import", actor: "Admin"
          } });
        }
        await tx.activityLog.create({ data: {
          actor: "Admin", action: previous ? "imported update" : "imported",
          module: "Product", recordId: product.slug, details: `Imported ${saved.name} from CSV`
        } });
      }, { maxWait: 15_000, timeout: 15_000 });
      imported++;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        errors.push(`Line ${product.line}: SKU conflicts with another product.`);
      } else {
        throw error;
      }
    }
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
  return Response.json({ imported, errors }, { headers: { "Cache-Control": "no-store" } });
}
