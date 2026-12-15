import { z } from "zod";
import { track, utcDay, visitorHash } from "@/lib/server/analytics";
import { recipientState } from "@/lib/server/gifts";
import { ok, readJson, route, routeId } from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { services } from "@/lib/server/services";

const schema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("view"), owner: z.boolean().optional() }),
  z.object({ type: z.literal("open") }),
  z.object({ type: z.literal("answer"), answer: z.enum(["yes", "no"]) }),
]);

type Ctx = { params: Promise<{ id: string }> };

/** Recipient engagement: de-duplicated views, first open and the final answer. */
export const POST = route(async (request: Request, ctx: Ctx) => {
  const id = await routeId(ctx);
  await enforceRateLimit("view", request, id);
  const event = await readJson(request, schema);
  const state = await recipientState(id);
  if (state.state !== "ready") return ok({ recorded: false });

  const { store } = services();
  const gift = state.record;
  if (event.type === "view") {
    if (event.owner) return ok({ recorded: false });
    const day = utcDay();
    const counted = await store.recordView(gift.id, visitorHash(request, day), day);
    if (counted) await track("gift_viewed", gift.id, { occasion: gift.occasion });
    return ok({ recorded: counted });
  }
  if (event.type === "open") {
    const first = await store.markOpened(gift.id);
    if (first) await track("gift_opened", gift.id, { occasion: gift.occasion });
    return ok({ recorded: first });
  }
  await store.setAnswer(gift.id, event.answer);
  await track("final_answer", gift.id, { answer: event.answer });
  return ok({ recorded: true });
});
