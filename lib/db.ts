import { PrismaClient } from "@prisma/client";
const g = globalThis as unknown as { db?: PrismaClient };
export const db = g.db ?? (g.db = new PrismaClient());
<<<<<<< HEAD
=======

export async function safeDatabaseQuery<T>(operation: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    console.error("Database operation failed; using a fallback response.", error);
    return fallback;
  }
}
>>>>>>> 28eaf96 (first commit)
