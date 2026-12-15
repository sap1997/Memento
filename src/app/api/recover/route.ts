import { z } from "zod";
import { ok, readJson, route } from "@/lib/server/http";
import { recoverByPayment } from "@/lib/server/payments/service";
import { enforceRateLimit } from "@/lib/server/rate-limit";

const schema = z.object({
  paymentId: z
    .string()
    .trim()
    .regex(/^(?:pay_[A-Za-z0-9_]{6,40}|\d{6,24}|payu_[A-Za-z0-9_]{6,40})$/, {
      error: "Enter the payment ID from your receipt (Razorpay “pay_…”, or PayU’s numeric mihpayid).",
    }),
  contact: z
    .string()
    .trim()
    .min(5, { error: "Enter the email, phone, or surprise ID used with that payment." })
    .max(120),
});

/** Finds the link to a paid surprise from the payment ID and the email or phone used at checkout. */
export const POST = route(async (request: Request) => {
  await enforceRateLimit("recover", request);
  const { paymentId, contact } = await readJson(request, schema);
  return ok(await recoverByPayment(paymentId, contact));
});
