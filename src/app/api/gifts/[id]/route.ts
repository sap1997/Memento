import { z } from "zod";
import { authorizeSender, deleteGift, recipientState, senderView, updateGift } from "@/lib/server/gifts";
import { ApiError, bearerToken, fail, ok, readJson, requireToken, route, routeId } from "@/lib/server/http";
import { reconcile } from "@/lib/server/payments/service";
import { enforceRateLimit } from "@/lib/server/rate-limit";

type Ctx = { params: Promise<{ id: string }> };

/**
 * With the sender's edit token: the full sender view.
 * Without: the recipient view — paid gifts only; locked gifts return only the unlock time.
 */
export const GET = route(async (request: Request, ctx: Ctx) => {
  const id = await routeId(ctx);
  const token = bearerToken(request);
  if (token) {
    let gift = await authorizeSender(id, token);
    if (await reconcile(gift).catch(() => false)) gift = await authorizeSender(id, token);
    return ok(await senderView(gift));
  }

  const state = await recipientState(id);
  if (state.state === "expired") return fail(new ApiError(410, "expired", "This surprise has expired."));
  if (state.state === "locked") return ok({ locked: true, unlock_at: state.unlockAt, server_now: state.serverNow });
  return ok({ locked: false, gift: state.gift });
});

export const PATCH = route(async (request: Request, ctx: Ctx) => {
  const gift = await authorizeSender(await routeId(ctx), requireToken(request));
  await enforceRateLimit("updateGift", request, gift.publicId);
  const body = await readJson(request, z.unknown());
  return ok(await updateGift(gift, body));
});

export const DELETE = route(async (request: Request, ctx: Ctx) => {
  const gift = await authorizeSender(await routeId(ctx), requireToken(request));
  await deleteGift(gift);
  return ok({ deleted: true });
});
