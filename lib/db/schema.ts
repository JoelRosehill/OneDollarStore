import { sql } from "drizzle-orm";
import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/** Epoch-ms timestamp column helper. */
const timestamp = (name: string) => integer(name, { mode: "number" });

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  // 'admin' | 'customer'
  role: text("role").notNull().default("customer"),
  createdAt: timestamp("created_at").notNull(),
});

export const sessions = sqliteTable("sessions", {
  // SHA-256 hash of the raw session token (never store the raw token).
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull(),
});

export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  description: text("description").notNull().default(""),
  priceCents: integer("price_cents").notNull().default(99),
  // Primary aisle, kept for compatibility: 'programming' | 'design' | 'everyday'
  category: text("category").notNull(),
  // JSON array of aisle keys (a tool can be in more than one aisle).
  categories: text("categories").notNull().default("[]"),
  // JSON-encoded string[] of tags.
  tags: text("tags").notNull().default("[]"),
  coverImagePath: text("cover_image_path"),
  // JSON pixel-art icon (see lib/icon.ts). When set, used as the cover art.
  iconData: text("icon_data"),
  zipFilePath: text("zip_file_path"),
  zipOriginalName: text("zip_original_name"),
  zipSizeBytes: integer("zip_size_bytes"),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  // Null for guest (not-signed-in) purchases.
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  // For guest orders: SHA-256 of the guest cookie token that owns this order.
  guestToken: text("guest_token"),
  // 'pending' | 'paid' | 'failed' | 'refunded'
  status: text("status").notNull().default("pending"),
  // 'mock' | 'stripe'
  provider: text("provider").notNull().default("mock"),
  providerRef: text("provider_ref"),
  totalCents: integer("total_cents").notNull(),
  createdAt: timestamp("created_at").notNull(),
  paidAt: timestamp("paid_at"),
});

export const orderItems = sqliteTable(
  "order_items",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    // Price snapshot at purchase time.
    unitPriceCents: integer("unit_price_cents").notNull(),
  },
  (table) => [
    uniqueIndex("order_items_order_product_unq").on(
      table.orderId,
      table.productId,
    ),
  ],
);

/**
 * One-time, time-limited download permits for guest (not-signed-in) buyers.
 * Tied to one computer by IP and/or the guest cookie; single use; 15-min expiry.
 */
export const downloadGrants = sqliteTable("download_grants", {
  // Random token used in the download URL.
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  orderId: text("order_id").references(() => orders.id, {
    onDelete: "cascade",
  }),
  ip: text("ip").notNull().default(""),
  // SHA-256 of the guest cookie token, for cookie-based binding.
  guestToken: text("guest_token").notNull().default(""),
  expiresAt: timestamp("expires_at").notNull(),
  consumedAt: timestamp("consumed_at"),
  createdAt: timestamp("created_at").notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type DownloadGrant = typeof downloadGrants.$inferSelect;

export const CATEGORIES = ["programming", "design", "everyday"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  programming: "For Programmers",
  design: "For Designers",
  everyday: "For Everyday Users",
};

export function isCategory(value: unknown): value is Category {
  return (
    typeof value === "string" &&
    (CATEGORIES as readonly string[]).includes(value)
  );
}

/** Parse the JSON categories array into validated, de-duplicated aisle keys. */
export function parseCategoryList(raw: string | null | undefined): Category[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) {
      return Array.from(new Set(arr.filter(isCategory)));
    }
  } catch {
    // fall through
  }
  return [];
}

/** A product's aisles, falling back to the legacy single `category`. */
export function productAisles(p: {
  categories?: string | null;
  category?: string | null;
}): Category[] {
  const cats = parseCategoryList(p.categories);
  if (cats.length) return cats;
  return isCategory(p.category) ? [p.category] : [];
}

export { sql };
