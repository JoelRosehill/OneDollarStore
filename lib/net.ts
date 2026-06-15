import "server-only";
import { headers } from "next/headers";

function firstIp(xff: string | null, real: string | null): string {
  if (xff) return xff.split(",")[0]!.trim();
  return real?.trim() ?? "";
}

/** Best-effort client IP from the current request headers (server components/actions). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return firstIp(h.get("x-forwarded-for"), h.get("x-real-ip"));
}

/** Best-effort client IP from a Request/NextRequest (route handlers). */
export function ipFromRequest(req: Request): string {
  return firstIp(
    req.headers.get("x-forwarded-for"),
    req.headers.get("x-real-ip"),
  );
}
