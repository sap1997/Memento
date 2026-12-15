import { authorizeSender } from "@/lib/server/gifts";
import { ok, requireToken, route, routeId } from "@/lib/server/http";
import { startCheckout } from "@/lib/server/payments/service";
import { enforceRateLimit } from "@/lib/server/rate-limit";

type Ctx = { params: Promise<{ id: string }> };

/** Creates or reuses a payment order. The amount is taken from the server price list. */
export const POST = route(async (request: Request, ctx: Ctx) => {
  const gift = await authorizeSender(await routeId(ctx), requireToken(request));
  await enforceRateLimit("checkout", request);
  return ok(await startCheckout(gift), 201);
});
