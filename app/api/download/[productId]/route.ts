import { type NextRequest, NextResponse } from "next/server";
import { Readable } from "node:stream";
import { getCurrentUser, userOwnsProduct } from "@/lib/auth/session";
import { getProductById } from "@/lib/queries";
import { statStored, storedExists, streamStored } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Strip characters that could break the Content-Disposition header. */
function safeFilename(name: string): string {
  return name.replace(/[\r\n"\\]/g, "").replace(/[^\x20-\x7e]/g, "_") || "tool.zip";
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ productId: string }> },
) {
  const { productId } = await params;

  const user = await getCurrentUser();
  if (!user) {
    const next = encodeURIComponent(`/tools`);
    return NextResponse.redirect(
      new URL(`/login?next=${next}`, _req.url),
      302,
    );
  }

  const product = await getProductById(productId);
  if (!product || !product.zipFilePath) {
    return new NextResponse("Not found", { status: 404 });
  }

  const owns = await userOwnsProduct(user, product.id);
  if (!owns) {
    return new NextResponse("You do not own this tool", { status: 403 });
  }

  if (!storedExists(product.zipFilePath)) {
    return new NextResponse("File missing", { status: 404 });
  }

  const stat = await statStored(product.zipFilePath);
  const nodeStream = streamStored(product.zipFilePath);
  const webStream = Readable.toWeb(
    nodeStream as Readable,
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
