import { MEDIA_LIMITS } from "@/lib/retention";
import { notFound, route } from "@/lib/server/http";
import { services } from "@/lib/server/services";
import { LocalStorage } from "@/lib/server/storage/local";

/**
 * Serves the local storage driver (development and automated tests only).
 * Responds 404 whenever R2 is configured. URLs are HMAC-signed and expire.
 */
type Ctx = { params: Promise<{ key: string[] }> };

async function localStorageFor(ctx: Ctx) {
  const { storage } = services();
  if (!(storage instanceof LocalStorage)) throw notFound();
  const { key } = await ctx.params;
  return { storage, key: key.join("/") };
}

export const GET = route(async (request: Request, ctx: Ctx) => {
  const { storage, key } = await localStorageFor(ctx);
  if (!storage.verifyGet(key, new URL(request.url).searchParams)) {
    return new Response("Forbidden", { status: 403 });
  }
  const body = await storage.get(key, MEDIA_LIMITS.maxBytes * 2);
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": key.endsWith(".webp") ? "image/webp" : "application/octet-stream",
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
});

export const PUT = route(async (request: Request, ctx: Ctx) => {
  const { storage, key } = await localStorageFor(ctx);
  const contentType = request.headers.get("content-type") ?? "";
  const { ok, length } = storage.verifyPut(key, contentType, new URL(request.url).searchParams);
  if (!ok || !key.startsWith("tmp/")) return new Response("Forbidden", { status: 403 });
  const body = Buffer.from(await request.arrayBuffer());
  if (body.byteLength !== length || body.byteLength > MEDIA_LIMITS.maxBytes) {
    return new Response("Content length does not match the signed upload", { status: 400 });
  }
  await storage.put(key, body);
  return new Response(null, { status: 200 });
});
