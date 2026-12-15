import { z } from "zod";
import { AUDIO_LIMITS } from "@/lib/retention";
import { authorizeSender, presignAudio } from "@/lib/server/gifts";
import { ok, readJson, requireToken, route, routeId } from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";

const schema = z.object({
  contentType: z.enum(AUDIO_LIMITS.allowedTypes, { error: "Please choose an MP3 or M4A audio file." }),
  size: z
    .number()
    .int()
    .positive()
    .max(AUDIO_LIMITS.maxBytes, { error: "Audio can be up to 3 MB." }),
});

type Ctx = { params: Promise<{ id: string }> };

export const POST = route(async (request: Request, ctx: Ctx) => {
  const gift = await authorizeSender(await routeId(ctx), requireToken(request));
  await enforceRateLimit("presign", request, gift.publicId);
  const input = await readJson(request, schema);
  return ok(await presignAudio(gift, input), 201);
});
