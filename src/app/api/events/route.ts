import { z } from "zod";
import { OCCASION_IDS } from "@/lib/occasions";
import { PACKAGE_IDS } from "@/lib/packages";
import { track } from "@/lib/server/analytics";
import { isValidPublicId } from "@/lib/server/crypto";
import { ok, readJson, route } from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { services } from "@/lib/server/services";

/** Client analytics. Only allow-listed events with enumerated values — no free text, no PII. */
const schema = z.discriminatedUnion("name", [
  z.object({
    name: z.literal("package_selected"),
    package: z.enum(PACKAGE_IDS),
    occasion: z.enum(OCCASION_IDS).optional(),
  }),
  z.object({
    name: z.literal("share_clicked"),
    channel: z.enum(["copy", "whatsapp", "native", "preview"]),
    publicId: z.string().max(32).optional(),
  }),
]);

export const POST = route(async (request: Request) => {
  await enforceRateLimit("events", request);
  const event = await readJson(request, schema);
  if (event.name === "package_selected") {
    await track("package_selected", null, { package: event.package, occasion: event.occasion ?? null });
  } else {
    let giftId: string | null = null;
    if (event.publicId && isValidPublicId(event.publicId)) {
      giftId = (await services().store.getGiftByPublicId(event.publicId))?.id ?? null;
    }
    await track("share_clicked", giftId, { channel: event.channel });
  }
  return ok({ recorded: true }, 202);
});
