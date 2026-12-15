import { z } from "zod";
import { createGift } from "@/lib/server/gifts";
import { ok, readJson, route } from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";

/** Creates an unpaid draft. Returns the public ID and a one-time edit token for the sender. */
export const POST = route(async (request: Request) => {
  await enforceRateLimit("createGift", request);
  const body = await readJson(request, z.unknown());
  return ok(await createGift(body), 201);
});
