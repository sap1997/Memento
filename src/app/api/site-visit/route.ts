import { z } from "zod";
import { ok, readJson, route } from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { recordSiteVisitQuietly } from "@/lib/server/site-visits";

const schema = z.object({
  path: z.string().min(1).max(512),
});

/** Fire-and-forget site visit beacon. Always returns 200. */
export const POST = route(async (request: Request) => {
  await enforceRateLimit("siteVisit", request);
  const body = await readJson(request, schema);
  const recorded = await recordSiteVisitQuietly(request, body.path);
  return ok({ recorded });
});
