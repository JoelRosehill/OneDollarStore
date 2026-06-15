"use server";

import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { downloadGrants, orderItems, orders, products } from "@/lib/db/schema";
import { getCurrentUser, userOwnsProduct } from "@/lib/auth/session";
import { ensureGuestHash, getGuestHash } from "@/lib/auth/guest";
import { authorizeOrder } from "@/lib/orders";
import { clientIp } from "@/lib/net";
import { paymentProvider } from "@/lib/payments";
import { newId } from "@/lib/utils";

/** One-time guest download window. */
const GRANT_TTL_MS = 15 * 60 * 1000;

/**
 * Begin a purchase. Signing in is optional: guests get an order bound to a
 * guest cookie. Asks the payment provider for a checkout URL, then redirects.
 */
export async function startCheckout(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  const user = await getCurrentUser();

  const product = await db
    .select()
    .from(products)
    .where(and(eq(products.id, productId), eq(products.published, true)))
    .get();
  if (!product) redirect("/tools");

  // Signed-in buyers who already own it go straight to their library.
  if (user && (await userOwnsProduct(user, product.id))) {
    redirect("/library");
  }

  const guestHash = user ? null : await ensureGuestHash();
  const now = Date.now();
  const orderId = newId();

  await db.insert(orders).values({
    id: orderId,
    userId: user?.id ?? null,
    guestToken: guestHash,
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
    userEmail: user?.email ?? "guest",
  });
  await db.update(orders).set({ providerRef }).where(eq(orders.id, orderId));

  redirect(checkoutUrl);
}

/** Complete the (mock) payment for an order the visitor owns. */
export async function payOrder(formData: FormData) {
  const orderId = String(formData.get("orderId") ?? "");
  const order = await db.select().from(orders).where(eq(orders.id, orderId)).get();
  if (!order) redirect("/tools");
  if (!(await authorizeOrder(order))) redirect("/tools");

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

  // Guests have no library, so mint one-time, IP/cookie-bound, 15-min grants.
  if (result.status === "paid" && !order.userId) {
    const ip = await clientIp();
    const guestHash = order.guestToken ?? (await getGuestHash()) ?? "";
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id))
      .all();
    const expiresAt = Date.now() + GRANT_TTL_MS;
    for (const item of items) {
      await db.insert(downloadGrants).values({
        id: randomBytes(24).toString("hex"),
        productId: item.productId,
        orderId: order.id,
        ip,
        guestToken: guestHash,
        expiresAt,
        consumedAt: null,
        createdAt: Date.now(),
      });
    }
  }

  redirect(`/orders/${order.id}/success`);
}
