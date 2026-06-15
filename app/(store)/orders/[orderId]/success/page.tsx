import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import {
  Confetti,
  DownloadSimple,
  Timer,
  Desktop,
} from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/db";
import { downloadGrants, orderItems, orders, products } from "@/lib/db/schema";
import { authorizeOrder } from "@/lib/orders";
import { ChalkboardPanel } from "@/components/ChalkboardPanel";
import { ProductCover } from "@/components/ProductCover";

export const metadata: Metadata = { title: "Order complete" };

export default async function SuccessPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  const order = await db.select().from(orders).where(eq(orders.id, orderId)).get();
  if (!order) notFound();
  if (!(await authorizeOrder(order))) {
    if (order.userId) redirect("/login");
    notFound();
  }
  if (order.status !== "paid") redirect(`/checkout/${order.id}`);

  const item = await db
    .select({ product: products })
    .from(orderItems)
    .innerJoin(products, eq(orderItems.productId, products.id))
    .where(eq(orderItems.orderId, order.id))
    .get();
  if (!item) notFound();

  const product = item.product;
  const isGuest = !order.userId;

  // Guest: find this order's one-time download grant for the product.
  const grant = isGuest
    ? await db
        .select()
        .from(downloadGrants)
        .where(eq(downloadGrants.orderId, order.id))
        .get()
    : null;

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <ChalkboardPanel className="p-8 text-center">
        <Confetti size={44} weight="fill" className="mx-auto text-vermilion-500" />
        <p className="mt-3 font-chalk text-2xl text-sage-500">It&rsquo;s yours</p>
        <h1 className="font-display text-3xl font-bold text-chalk">
          Thanks for shopping!
        </h1>
        <p className="mt-2 text-sm text-chalk-dim">
          {isGuest
            ? `${product.title} is ready to download.`
            : `${product.title} is now in your library.`}
        </p>

        <div className="crate mx-auto mt-6 w-40 overflow-hidden rounded-[10px] p-2">
          <ProductCover
            product={product}
            className="aspect-[4/3] w-full rounded-[6px] object-cover"
          />
        </div>

        {isGuest ? (
          <div className="mt-7 flex flex-col gap-3">
            <Link
              href={grant ? `/api/guest-download/${grant.id}` : "#"}
              className="sign-btn"
              prefetch={false}
            >
              <DownloadSimple weight="bold" /> Download .zip
            </Link>
            <div className="rounded-[10px] border border-walnut-600 bg-walnut-900/40 px-4 py-3 text-left text-xs text-chalk-dim">
              <p className="flex items-center gap-1.5">
                <Timer size={14} className="text-vermilion-400" /> This link works
                once and expires 15 minutes after purchase.
              </p>
              <p className="mt-1.5 flex items-center gap-1.5">
                <Desktop size={14} className="text-vermilion-400" /> It only works
                on this computer.
              </p>
            </div>
            <p className="text-xs text-chalk-dim">
              Want it forever?{" "}
              <Link
                href="/register"
                className="font-semibold text-vermilion-400"
              >
                Create an account
              </Link>{" "}
              to keep your purchases in a library.
            </p>
          </div>
        ) : (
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
        )}
      </ChalkboardPanel>
    </div>
  );
}
