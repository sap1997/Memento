import { z } from "zod";
import { razorpayCredentials } from "@/lib/server/env";
import { notFound, ok, readJson, route } from "@/lib/server/http";
import { LocalPaymentProvider } from "@/lib/server/payments/local";
import { handleWebhook } from "@/lib/server/payments/service";
import { checkoutSignature, webhookSignature } from "@/lib/server/payments/signatures";
import { services } from "@/lib/server/services";

const schema = z.object({
  orderId: z.string().startsWith("order_local_").max(64),
  outcome: z.enum(["success", "failure"]),
  /** Also deliver a signed webhook through the real webhook handler (as Razorpay would). */
  deliverWebhook: z.boolean().default(false),
});

/**
 * Local test checkout (development and automated tests only). It stands in for
 * the Razorpay Checkout modal: it creates a simulated payment and returns a
 * response signed exactly like Razorpay's, which the browser then submits to
 * the normal confirm endpoint for server-side verification. 404 when Razorpay is configured.
 */
export const POST = route(async (request: Request) => {
  const { payments } = services();
  if (!(payments instanceof LocalPaymentProvider)) throw notFound();
  const input = await readJson(request, schema);
  const payment = await payments.simulatePayment({ orderId: input.orderId, outcome: input.outcome });
  if (!payment) throw notFound();

  if (input.deliverWebhook) {
    const event = payment.status === "captured" ? "payment.captured" : "payment.failed";
    const body = JSON.stringify({
      entity: "event",
      event,
      payload: {
        payment: {
          entity: {
            id: payment.id,
            order_id: payment.orderId,
            amount: payment.amount,
            currency: payment.currency,
            status: payment.status,
            email: payment.email,
            contact: payment.contact,
            created_at: payment.createdAt,
          },
        },
      },
      created_at: payment.createdAt,
    });
    const { webhookSecret } = razorpayCredentials();
    await handleWebhook(body, webhookSignature(body, webhookSecret), `evt_local_${payment.id}`);
  }

  if (payment.status !== "captured") {
    return ok({
      status: "failed",
      error: {
        code: "BAD_REQUEST_ERROR",
        description: "Test payment declined.",
        reason: "payment_failed",
        metadata: { order_id: payment.orderId, payment_id: payment.id },
      },
    });
  }
  const { keySecret } = razorpayCredentials();
  return ok({
    status: "success",
    response: {
      razorpay_order_id: payment.orderId!,
      razorpay_payment_id: payment.id,
      razorpay_signature: checkoutSignature(payment.orderId!, payment.id, keySecret),
    },
  });
});
