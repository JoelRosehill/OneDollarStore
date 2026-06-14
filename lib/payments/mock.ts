import { randomUUID } from "node:crypto";
import type {
  ConfirmPaymentInput,
  ConfirmPaymentResult,
  CreateCheckoutInput,
  CreateCheckoutResult,
  PaymentProvider,
} from "./provider";

/**
 * Mock provider: the checkout URL is our own in-app page, and confirming a
 * payment succeeds instantly. Mirrors the shape a real Stripe provider returns.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = "mock" as const;

  async createCheckout(
    input: CreateCheckoutInput,
  ): Promise<CreateCheckoutResult> {
    return {
      checkoutUrl: `/checkout/${input.order.id}`,
      providerRef: `mock_${randomUUID()}`,
    };
  }

  async confirmPayment(
    input: ConfirmPaymentInput,
  ): Promise<ConfirmPaymentResult> {
    return {
      status: "paid",
      providerRef: input.order.providerRef ?? `mock_${randomUUID()}`,
      paidAt: Date.now(),
    };
  }
}
