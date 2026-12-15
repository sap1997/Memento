import { route } from "@/lib/server/http";
import { handleWebhook } from "@/lib/server/payments/service";

const MAX_BODY = 256 * 1024;

/** Razorpay webhooks. The signature is verified against the exact raw body. */
export const POST = route(async (request: Request) => {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return Response.json({ ok: false, result: "too_large" }, { status: 413 });
  const outcome = await handleWebhook(
    raw,
    request.headers.get("x-razorpay-signature"),
    request.headers.get("x-razorpay-event-id"),
  );
  return Response.json(outcome.body, { status: outcome.status, headers: { "Cache-Control": "no-store" } });
});
