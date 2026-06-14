import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { Confetti, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/db";
import { orderItems, orders, products } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { ChalkboardPanel } from "@/components/ChalkboardPanel";
import { ProductCover } from "@/components/ProductCover";

export const metadata: Metadata = { title: "Order complete" };

export default async function SuccessPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const order = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.userId, user.id)))
    .get();
  if (!order) notFound();
  if (order.status !== "paid") redirect(`/checkout/${order.id}`);

  const item = await db
    .select({ product: products })
    .from(orderItems)
    .innerJoin(products, eq(orderItems.productId, products.id))
    .where(eq(orderItems.orderId, order.id))
    .get();
  if (!item) notFound();

  const product = item.product;

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <ChalkboardPanel className="p-8 text-center">
        <Confetti size={44} weight="fill" className="mx-auto text-vermilion-500" />
        <p className="mt-3 font-chalk text-2xl text-sage-500">It&rsquo;s yours</p>
        <h1 className="font-display text-3xl font-bold text-chalk">
          Thanks for shopping!
        </h1>
        <p className="mt-2 text-sm text-chalk-dim">
          {product.title} is now in your library.
        </p>

        <div className="crate mx-auto mt-6 w-40 overflow-hidden rounded-[10px] p-2">
          <ProductCover
            product={product}
            className="aspect-[4/3] w-full rounded-[6px] object-cover"
          />
        </div>

        <div className="mt-7 flex flex-col gap-3">
          <Link
            href={`/api/download/${product.id}`}
            className="sign-btn"
            prefetch={false}
          >
            <DownloadSimple weight="bold" /> Download .zip
          </Link>
          <Link href="/library" className="wood-btn">
            Go to my library
          </Link>
        </div>
      </ChalkboardPanel>
    </div>
  );
}
