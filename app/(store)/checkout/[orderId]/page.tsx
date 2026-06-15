import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { Lock } from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/db";
import { orderItems, orders, products } from "@/lib/db/schema";
import { authorizeOrder } from "@/lib/orders";
import { payOrder } from "@/app/actions/checkout";
import { ChalkboardPanel } from "@/components/ChalkboardPanel";
import { SubmitButton } from "@/components/SubmitButton";
import { ProductCover } from "@/components/ProductCover";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  const order = await db.select().from(orders).where(eq(orders.id, orderId)).get();
  if (!order) notFound();
  // A user order viewed while signed out: nudge to sign in. Otherwise gate.
  if (!(await authorizeOrder(order))) {
    if (order.userId) {
      redirect(`/login?next=${encodeURIComponent(`/checkout/${orderId}`)}`);
    }
    notFound();
  }
  if (order.status === "paid") redirect(`/orders/${order.id}/success`);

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
      <ChalkboardPanel className="p-8">
        <p className="font-chalk text-2xl text-sage-500">Almost yours</p>
        <h1 className="font-display text-3xl font-bold text-chalk">Checkout</h1>

        <div className="crate mt-6 flex items-center gap-4 rounded-[12px] p-3">
          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-[8px] border border-black/40">
            <ProductCover product={product} className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display font-bold text-chalk">
              {product.title}
            </p>
            <p className="truncate text-sm text-chalk-dim">{product.summary}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-walnut-600 pt-4">
          <span className="text-chalk-dim">Total</span>
          <span className="font-display text-2xl font-bold text-chalk">
            {formatPrice(order.totalCents)}
          </span>
        </div>

        <form action={payOrder} className="mt-6">
          <input type="hidden" name="orderId" value={order.id} />
          <SubmitButton pendingText="Processing payment..." className="sign-btn w-full text-base">
            Pay {formatPrice(order.totalCents)}
          </SubmitButton>
        </form>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-chalk-dim">
          <Lock size={14} /> Demo checkout. No real payment is taken.
        </p>
      </ChalkboardPanel>
    </div>
  );
}
