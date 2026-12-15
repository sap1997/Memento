import { z } from "zod";
import { authorizeSender, removePhoto } from "@/lib/server/gifts";
import { notFound, ok, requireToken, route } from "@/lib/server/http";

type Ctx = { params: Promise<{ id: string; photoId: string }> };

export const DELETE = route(async (request: Request, ctx: Ctx) => {
  const { id, photoId } = await ctx.params;
  const gift = await authorizeSender(id, requireToken(request));
  if (!z.uuid().safeParse(photoId).success) throw notFound();
  await removePhoto(gift, photoId);
  return ok({ deleted: true });
});
