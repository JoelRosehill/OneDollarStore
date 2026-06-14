import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { sessions, users, type User } from "@/lib/db/schema";

export const SESSION_COOKIE = "ods_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const REFRESH_THRESHOLD_MS = SESSION_TTL_MS / 2;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Create a session row and set the cookie. Returns the raw token. */
export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const id = hashToken(token);
  const now = Date.now();
  await db.insert(sessions).values({
    id,
    userId,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(now + SESSION_TTL_MS),
  });
}

/** Clear the current session (logout). */
export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  }
  cookieStore.delete(SESSION_COOKIE);
}

/**
 * Resolve the current user from the session cookie.
 * Cached per-request so repeated calls in one render share one lookup.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const id = hashToken(token);
  const row = await db
    .select({ session: sessions, user: users })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, id))
    .get();

  if (!row) return null;

  const now = Date.now();
  if (row.session.expiresAt <= now) {
    await db.delete(sessions).where(eq(sessions.id, id));
    return null;
  }

  // Sliding refresh: extend if past the halfway point.
  if (row.session.expiresAt - now < REFRESH_THRESHOLD_MS) {
    const next = now + SESSION_TTL_MS;
    await db
      .update(sessions)
      .set({ expiresAt: next })
      .where(eq(sessions.id, id));
    try {
      const cookieStore2 = await cookies();
      cookieStore2.set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: new Date(next),
      });
    } catch {
      // Cookie may be read-only in some contexts (e.g. RSC render); ignore.
    }
  }

  return row.user;
});

export function isAdmin(user: User | null): boolean {
  return user?.role === "admin";
}

/**
 * True if the user is entitled to download a product:
 * they have a paid order containing it, or they are an admin.
 */
export async function userOwnsProduct(
  user: User | null,
  productId: string,
): Promise<boolean> {
  if (!user) return false;
  if (user.role === "admin") return true;

  const { orders, orderItems } = await import("@/lib/db/schema");
  const row = await db
    .select({ id: orderItems.id })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(
      and(
        eq(orderItems.productId, productId),
        eq(orders.userId, user.id),
        eq(orders.status, "paid"),
      ),
    )
    .get();

  return Boolean(row);
}
