import { authorizeSender, recipientState, shareUrl } from "@/lib/server/gifts";
import { bearerToken, ok, route, routeId } from "@/lib/server/http";
import { reconcile } from "@/lib/server/payments/service";

type Ctx = { params: Promise<{ id: string }> };

/** Lightweight polling endpoint. Never returns gift content. */
export const GET = route(async (request: Request, ctx: Ctx) => {
  const id = await routeId(ctx);
  const token = bearerToken(request);
  if (token) {
    let gift = await authorizeSender(id, token);
    if (await reconcile(gift).catch(() => false)) gift = await authorizeSender(id, token);
    return ok({
      status: gift.status,
      shareUrl: gift.status === "paid" ? shareUrl(gift.publicId) : null,
      viewCount: gift.viewCount,
      openedAt: gift.openedAt,
      answer: gift.answer,
    });
  }

  const state = await recipientState(id);
  if (state.state === "locked") return ok({ state: "locked", unlockAt: state.unlockAt, serverNow: state.serverNow });
  return ok({ state: state.state });
});
