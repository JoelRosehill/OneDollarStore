import type { PaymentProvider } from "./provider";
import { MockPaymentProvider } from "./mock";

/**
 * Single place the live provider is chosen. To add Stripe later:
 *   if (selected === "stripe") return new StripePaymentProvider();
 */
function selectProvider(): PaymentProvider {
  const selected = process.env.PAYMENT_PROVIDER ?? "mock";
  switch (selected) {
    case "mock":
      return new MockPaymentProvider();
    default:
      // Until Stripe is implemented, fall back to mock so the app still runs.
      return new MockPaymentProvider();
  }
}

export const paymentProvider = selectProvider();
export type { PaymentProvider } from "./provider";
