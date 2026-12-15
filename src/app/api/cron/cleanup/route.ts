import { runCleanup } from "@/lib/server/cleanup";
import { safeEqual } from "@/lib/server/crypto";
import { readEnv } from "@/lib/server/env";
import { ApiError, ok, route } from "@/lib/server/http";

/** Scheduled by Vercel Cron (see vercel.json). Vercel sends `Authorization: Bearer $CRON_SECRET`. */
export const GET = route(async (request: Request) => {
  const secret = readEnv().CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret || !safeEqual(header, `Bearer ${secret}`)) {
    throw new ApiError(401, "unauthorized", "Unauthorized.");
  }
  return ok(await runCleanup());
});
