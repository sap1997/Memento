import { z } from "zod";
import { authorizeSender } from "@/lib/server/gifts";
import { ok, readJson, requireToken, route, routeId } from "@/lib/server/http";
import { confirmCheckout } from "@/lib/server/payments/service";

const schema = z.object({
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().min(1).max(128),
});

type Ctx = { params: Promise<{ id: string }> };

/**
 * Receives the Checkout handler response. The signature is verified and the
 * payment is fetched from the gateway before anything is marked paid.
 */
export const POST = route(async (request: Request, ctx: Ctx) => {
  const gift = await authorizeSender(await routeId(ctx), requireToken(request));
  const body = await readJson(request, schema);
  return ok(
    await confirmCheckout(gift, {
      orderId: body.razorpay_order_id,
      paymentId: body.razorpay_payment_id,
      signature: body.razorpay_signature,
    }),
  );
});
