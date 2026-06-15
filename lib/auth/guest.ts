import "server-only";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";

/**
 * Lightweight identity for not-signed-in buyers. A random token lives in an
 * httpOnly cookie; only its SHA-256 is stored on orders/grants. Used to bind a
 * guest's order and one-time download to their browser.
 */
export const GUEST_COOKIE = "ods_guest";
const GUEST_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export function hashGuest(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Read the current guest token hash, or null if no cookie. */
export async function getGuestHash(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(GUEST_COOKIE)?.value;
  return token ? hashGuest(token) : null;
}

/** Ensure a guest cookie exists (creating one if needed); return its hash. */
export async function ensureGuestHash(): Promise<string> {
  const store = await cookies();
  let token = store.get(GUEST_COOKIE)?.value;
  if (!token) {
    token = randomBytes(24).toString("hex");
    store.set(GUEST_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(Date.now() + GUEST_TTL_MS),
    });
  }
  return hashGuest(token);
}
