"use server";

import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orderItems, orders, products } from "@/lib/db/schema";
import { getCurrentUser, userOwnsProduct } from "@/lib/auth/session";
import { paymentProvider } from "@/lib/payments";
import { newId } from "@/lib/utils";

/**
 * Begin a purchase: create a pending order for one product, ask the payment
 * provider for a checkout URL, then send the buyer there.
 */
export async function startCheckout(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/tools`)}`);
  }

  const product = await db
    .select()
    .from(products)
    .where(and(eq(products.id, productId), eq(products.published, true)))
    .get();
  if (!product) redirect("/tools");

  // Already owned? Skip straight to the library.
  if (await userOwnsProduct(user, product.id)) {
    redirect("/library");
  }

  const now = Date.now();
  const orderId = newId();
  await db.insert(orders).values({
    id: orderId,
    userId: user.id,
    status: "pending",
    provider: paymentProvider.name,
    providerRef: null,
    totalCents: product.priceCents,
    createdAt: now,
    paidAt: null,
  });
  await db.insert(orderItems).values({
    id: newId(),
    orderId,
    productId: product.id,
    unitPriceCents: product.priceCents,
  });

  const order = await db.select().from(orders).where(eq(orders.id, orderId)).get();
  const { checkoutUrl, providerRef } = await paymentProvider.createCheckout({
    order: order!,
    product,
    userEmail: user.email,
  });
  await db
    .update(orders)
    .set({ providerRef })
    .where(eq(orders.id, orderId));

  redirect(checkoutUrl);
}

/** Complete the (mock) payment for an order the current user owns. */
export async function payOrder(formData: FormData) {
  const orderId = String(formData.get("orderId") ?? "");
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const order = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.userId, user.id)))
    .get();
  if (!order) redirect("/tools");

  if (order.status === "paid") {
    redirect(`/orders/${order.id}/success`);
  }

  const result = await paymentProvider.confirmPayment({ order });
  await db
    .update(orders)
    .set({
      status: result.status,
      providerRef: result.providerRef,
      paidAt: result.status === "paid" ? result.paidAt : null,
    })
    .where(eq(orders.id, order.id));

  redirect(`/orders/${order.id}/success`);
}
