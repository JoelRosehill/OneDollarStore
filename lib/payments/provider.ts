import type { Order, Product } from "@/lib/db/schema";

export interface CreateCheckoutInput {
  order: Order;
  product: Product;
  userEmail: string;
}

export interface CreateCheckoutResult {
  /** Where to send the buyer to complete payment. */
  checkoutUrl: string;
  /** Provider-specific reference stored on the order. */
  providerRef: string;
}

export interface ConfirmPaymentInput {
  order: Order;
  /** Provider webhook/body payload, unused by the mock provider. */
  payload?: unknown;
}

export interface ConfirmPaymentResult {
  status: "paid" | "failed";
  providerRef: string;
  paidAt: number;
}

/**
 * The seam every checkout call site talks to. Swapping in Stripe later means
 * implementing this interface and a webhook handler; no call sites change.
 */
export interface PaymentProvider {
  readonly name: "mock" | "stripe";
  createCheckout(input: CreateCheckoutInput): Promise<CreateCheckoutResult>;
  confirmPayment(input: ConfirmPaymentInput): Promise<ConfirmPaymentResult>;
}
