import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("slugs") ?? "";
  const slugs = Array.from(new Set(raw.split(",").filter(slug => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))))
    .slice(0, 8);
  if (!slugs.length) return Response.json([], { headers: { "Cache-Control": "no-store" } });

  const products = await db.product.findMany({
    where: { slug: { in: slugs }, active: true, stock: { gt: 0 } },
    select: {
      slug: true, name: true, brand: true, category: true, price: true, was: true,
      stock: true, tone: true, isNew: true, best: true, about: true, use: true,
      image: true, active: true
    }
  });
  const bySlug = new Map(products.map(product => [product.slug, product]));
  return Response.json(slugs.flatMap(slug => {
    const product = bySlug.get(slug);
    return product ? [product] : [];
  }), { headers: { "Cache-Control": "no-store" } });
}
