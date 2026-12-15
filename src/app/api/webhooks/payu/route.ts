import { route } from "@/lib/server/http";
import { handlePayuWebhook } from "@/lib/server/payments/service";

const MAX_BODY = 256 * 1024;

/** PayU server-to-server webhooks. Reverse-hash verified inside the handler. */
export const POST = route(async (request: Request) => {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY) return Response.json({ ok: false, result: "too_large" }, { status: 413 });
  const outcome = await handlePayuWebhook(request);
  return Response.json(outcome.body, { status: outcome.status, headers: { "Cache-Control": "no-store" } });
});
