import { type NextRequest, NextResponse } from "next/server";
import { Readable } from "node:stream";
import { getProductById } from "@/lib/queries";
import {
  coverContentType,
  statStored,
  storedExists,
  streamStored,
} from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ productId: string }> },
) {
  const { productId } = await params;
  const product = await getProductById(productId);

  if (!product?.coverImagePath || !storedExists(product.coverImagePath)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const stat = await statStored(product.coverImagePath);
  const nodeStream = streamStored(product.coverImagePath);
  const webStream = Readable.toWeb(
    nodeStream as Readable,
  ) as unknown as ReadableStream;

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      "Content-Type": coverContentType(product.coverImagePath),
      "Content-Length": String(stat.size),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
