import { PrismaClient } from "@prisma/client";
import { products } from "../lib/products.ts";
const db = new PrismaClient();
for (const p of products) await db.product.upsert({ where:{slug:p.slug}, update:{}, create:p });
await db.$disconnect();
