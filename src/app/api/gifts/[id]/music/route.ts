import { z } from "zod";
import { authorizeSender, finalizeAudio, removeCustomMusic } from "@/lib/server/gifts";
import { ok, readJson, requireToken, route, routeId } from "@/lib/server/http";

const schema = z.object({ uploadToken: z.string().min(20).max(1000) });

type Ctx = { params: Promise<{ id: string }> };

/** Finalises a custom soundtrack upload for Ultimate gifts. */
export const POST = route(async (request: Request, ctx: Ctx) => {
  const gift = await authorizeSender(await routeId(ctx), requireToken(request));
  const { uploadToken } = await readJson(request, schema);
  return ok(await finalizeAudio(gift, uploadToken), 201);
});

export const DELETE = route(async (request: Request, ctx: Ctx) => {
  const gift = await authorizeSender(await routeId(ctx), requireToken(request));
  await removeCustomMusic(gift);
  return ok({ ok: true });
});
