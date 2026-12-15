import { z } from "zod";
import { authorizeSender, finalizePhoto } from "@/lib/server/gifts";
import { ok, readJson, requireToken, route, routeId } from "@/lib/server/http";

const schema = z.object({ uploadToken: z.string().min(20).max(1000) });

type Ctx = { params: Promise<{ id: string }> };

/** Finalises an uploaded photo: verifies its contents, strips metadata and attaches it to the gift. */
export const POST = route(async (request: Request, ctx: Ctx) => {
  const gift = await authorizeSender(await routeId(ctx), requireToken(request));
  const { uploadToken } = await readJson(request, schema);
  return ok(await finalizePhoto(gift, uploadToken), 201);
});
