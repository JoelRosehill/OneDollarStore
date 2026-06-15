import { type NextRequest, NextResponse } from "next/server";
import { Readable } from "node:stream";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { downloadGrants } from "@/lib/db/schema";
import { getProductById } from "@/lib/queries";
import { statStored, storedExists, streamStored } from "@/lib/storage";
import { ipFromRequest } from "@/lib/net";
import { GUEST_COOKIE, hashGuest } from "@/lib/auth/guest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeFilename(name: string): string {
  return name.replace(/[\r\n"\\]/g, "").replace(/[^\x20-\x7e]/g, "_") || "tool.zip";
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const grant = await db
    .select()
    .from(downloadGrants)
    .where(eq(downloadGrants.id, token))
    .get();

  if (!grant) return new NextResponse("Not found", { status: 404 });

  const now = Date.now();
  if (grant.consumedAt) {
    return new NextResponse("This download link has already been used.", {
      status: 410,
    });
  }
  if (grant.expiresAt < now) {
    return new NextResponse("This download link has expired.", { status: 410 });
  }

  // Tied to one computer: the request must match the buyer's IP or guest cookie.
  const ip = ipFromRequest(req);
  const cookieToken = req.cookies.get(GUEST_COOKIE)?.value;
  const cookieHash = cookieToken ? hashGuest(cookieToken) : "";
  const ipMatches = !!grant.ip && !!ip && grant.ip === ip;
  const cookieMatches =
    !!grant.guestToken && !!cookieHash && grant.guestToken === cookieHash;
  if (!ipMatches && !cookieMatches) {
    return new NextResponse(
      "This download is locked to the computer that bought it.",
      { status: 403 },
    );
  }

  const product = await getProductById(grant.productId);
  if (!product?.zipFilePath || !storedExists(product.zipFilePath)) {
    return new NextResponse("File missing", { status: 404 });
  }

  // One-time: consume before streaming.
  await db
    .update(downloadGrants)
    .set({ consumedAt: now })
    .where(eq(downloadGrants.id, grant.id));

  const stat = await statStored(product.zipFilePath);
  const webStream = Readable.toWeb(
    streamStored(product.zipFilePath) as Readable,
  ) as unknown as ReadableStream;
  const filename = safeFilename(product.zipOriginalName ?? `${product.slug}.zip`);

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": String(stat.size),
      "Cache-Control": "private, no-store",
    },
  });
}
