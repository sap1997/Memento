import "server-only";
import { z } from "zod";
import { hmacHex, safeEqual } from "./crypto";

const payloadSchema = z.object({
  g: z.uuid(),
  u: z.uuid(),
  t: z.enum(["image/jpeg", "image/png", "image/webp", "audio/mpeg", "audio/mp4", "audio/aac"]),
  l: z.number().int().positive(),
  e: z.number().int(),
});

export type UploadClaim = z.output<typeof payloadSchema>;

/**
 * An upload token proves the server issued a specific upload slot (gift, upload
 * ID, type and size). Finalising requires it alongside the sender's edit token.
 */
export function signUploadToken(claim: UploadClaim, secret: string): string {
  const body = Buffer.from(JSON.stringify(claim)).toString("base64url");
  return `${body}.${hmacHex(secret, `upload|${body}`)}`;
}

export function verifyUploadToken(token: string, secret: string, now = Date.now()): UploadClaim | null {
  const [body, sig, extra] = token.split(".");
  if (!body || !sig || extra !== undefined) return null;
  if (!safeEqual(hmacHex(secret, `upload|${body}`), sig)) return null;
  try {
    const claim = payloadSchema.parse(JSON.parse(Buffer.from(body, "base64url").toString("utf8")));
    return claim.e * 1000 >= now ? claim : null;
  } catch {
    return null;
  }
}
