import "server-only";
import { getCurrentUser } from "@/lib/auth/session";
import { getGuestHash } from "@/lib/auth/guest";
import type { Order } from "@/lib/db/schema";

/**
 * Whether the current visitor may view/pay/see an order: the signed-in owner
 * for user orders, or the matching guest cookie for guest orders.
 */
export async function authorizeOrder(
  order: Pick<Order, "userId" | "guestToken">,
): Promise<boolean> {
  if (order.userId) {
    const user = await getCurrentUser();
    return !!user && user.id === order.userId;
  }
  if (order.guestToken) {
    const guest = await getGuestHash();
    return !!guest && guest === order.guestToken;
  }
  return false;
}
