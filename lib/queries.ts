import "server-only";
import { and, desc, eq, inArray, like } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  orderItems,
  orders,
  products,
  users,
  type Category,
  type Product,
} from "@/lib/db/schema";

export async function getPublishedProducts(opts?: {
  category?: Category;
}): Promise<Product[]> {
  // Match tools whose categories JSON array contains the requested aisle key.
  const where = opts?.category
    ? and(
        eq(products.published, true),
        like(products.categories, `%"${opts.category}"%`),
      )
    : eq(products.published, true);
  return db
    .select()
    .from(products)
    .where(where)
    .orderBy(desc(products.createdAt))
    .all();
}

export async function getLatestPublished(): Promise<Product | null> {
  const row = await db
    .select()
    .from(products)
    .where(eq(products.published, true))
    .orderBy(desc(products.createdAt))
    .limit(1)
    .get();
  return row ?? null;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await db
    .select()
    .from(products)
    .where(eq(products.slug, slug))
    .get();
  return row ?? null;
}

export async function getProductById(id: string): Promise<Product | null> {
  const row = await db.select().from(products).where(eq(products.id, id)).get();
  return row ?? null;
}

export async function getAllProducts(): Promise<Product[]> {
  return db.select().from(products).orderBy(desc(products.createdAt)).all();
}

/** Set of product ids the user owns (paid orders). Empty for anon. */
export async function getOwnedProductIds(
  userId: string | undefined,
): Promise<Set<string>> {
  if (!userId) return new Set();
  const rows = await db
    .select({ productId: orderItems.productId })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(and(eq(orders.userId, userId), eq(orders.status, "paid")))
    .all();
  return new Set(rows.map((r) => r.productId));
}

export async function getOwnedProducts(userId: string): Promise<Product[]> {
  const ids = await getOwnedProductIds(userId);
  if (ids.size === 0) return [];
  return db
    .select()
    .from(products)
    .where(inArray(products.id, [...ids]))
    .orderBy(desc(products.createdAt))
    .all();
}

export interface OrderRow {
  id: string;
  status: string;
  totalCents: number;
  createdAt: number;
  paidAt: number | null;
  buyerEmail: string;
  buyerName: string;
}

export async function getRecentOrders(limit = 50): Promise<OrderRow[]> {
  // Left join so guest orders (no user) are included.
  const rows = await db
    .select({
      id: orders.id,
      status: orders.status,
      totalCents: orders.totalCents,
      createdAt: orders.createdAt,
      paidAt: orders.paidAt,
      buyerEmail: users.email,
      buyerName: users.displayName,
    })
    .from(orders)
    .leftJoin(users, eq(orders.userId, users.id))
    .orderBy(desc(orders.createdAt))
    .limit(limit)
    .all();
  return rows.map((r) => ({
    ...r,
    buyerEmail: r.buyerEmail ?? "guest",
    buyerName: r.buyerName ?? "Guest",
  }));
}

export async function getAdminStats() {
  const allProducts = await db.select({ id: products.id, published: products.published }).from(products).all();
  const paidOrders = await db
    .select({ total: orders.totalCents })
    .from(orders)
    .where(eq(orders.status, "paid"))
    .all();
  return {
    productCount: allProducts.length,
    publishedCount: allProducts.filter((p) => p.published).length,
    orderCount: paidOrders.length,
    grossCents: paidOrders.reduce((sum, o) => sum + o.total, 0),
  };
}
