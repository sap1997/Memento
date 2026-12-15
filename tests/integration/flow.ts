import { POST as checkoutRoute } from "@/app/api/gifts/[id]/checkout/route";
import { POST as confirmRoute } from "@/app/api/gifts/[id]/checkout/confirm/route";
import { POST as createRoute } from "@/app/api/gifts/route";
import type { CheckoutSession, CreateGiftResponse } from "@/lib/gift-types";
import { razorpayCredentials } from "@/lib/server/env";
import { LocalPaymentProvider } from "@/lib/server/payments/local";
import { checkoutSignature } from "@/lib/server/payments/signatures";
import { services } from "@/lib/server/services";
import { validGift } from "../support/fixtures";
import { call, data } from "./helpers";

export async function createDraft(overrides: Record<string, unknown> = {}) {
  const res = await call(createRoute, { method: "POST", body: { ...validGift, ...overrides } });
  return data<CreateGiftResponse>(res);
}

export async function startCheckout(publicId: string, token: string) {
  return data<CheckoutSession>(await call(checkoutRoute, { method: "POST", token, params: { id: publicId } }));
}

export function localPayments(): LocalPaymentProvider {
  const { payments } = services();
  if (!(payments instanceof LocalPaymentProvider)) throw new Error("Expected local payments");
  return payments;
}

/** Simulates a customer paying, returning a Checkout response signed like Razorpay's. */
export async function simulatePayment(orderId: string, outcome: "success" | "failure" = "success") {
  const payment = await localPayments().simulatePayment({ orderId, outcome, email: "buyer@example.com", contact: "+91 98765 43210" });
  if (!payment) throw new Error("Unknown order");
  return {
    payment,
    response: {
      razorpay_order_id: orderId,
      razorpay_payment_id: payment.id,
      razorpay_signature: checkoutSignature(orderId, payment.id, razorpayCredentials().keySecret),
    },
  };
}

export async function confirm(publicId: string, token: string, body: unknown) {
  return call(confirmRoute, { method: "POST", token, params: { id: publicId }, body });
}

/** Creates a gift and pays for it through checkout + server-side confirmation. */
export async function createPaidGift(overrides: Record<string, unknown> = {}) {
  const draft = await createDraft(overrides);
  const session = await startCheckout(draft.publicId, draft.editToken);
  const { response, payment } = await simulatePayment(session.orderId);
  const res = await confirm(draft.publicId, draft.editToken, response);
  if (res.status !== 200) throw new Error(`confirm failed: ${res.text}`);
  return { ...draft, session, payment };
}
