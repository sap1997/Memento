import { z } from "zod";
import { MEDIA_LIMITS } from "@/lib/retention";
import { authorizeSender, presignPhoto } from "@/lib/server/gifts";
import { ok, readJson, requireToken, route, routeId } from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";

const schema = z.object({
  contentType: z.enum(MEDIA_LIMITS.allowedTypes, { error: "Please choose a JPEG, PNG or WebP image." }),
  size: z
    .number()
    .int()
    .positive()
    .max(MEDIA_LIMITS.maxBytes, { error: "Photos can be up to 5 MB." }),
});

type Ctx = { params: Promise<{ id: string }> };

export const POST = route(async (request: Request, ctx: Ctx) => {
  const gift = await authorizeSender(await routeId(ctx), requireToken(request));
  await enforceRateLimit("presign", request, gift.publicId);
  const input = await readJson(request, schema);
  return ok(await presignPhoto(gift, input), 201);
});
