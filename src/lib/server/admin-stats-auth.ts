import "server-only";
import { safeEqual } from "./crypto";
import { readEnv } from "./env";

/**
 * Returns true when the request presents ADMIN_STATS_SECRET via `?key=`
 * or `Authorization: Bearer …`. Missing/short secret in production never matches.
 */
export function adminStatsAuthorized(request: Request, keyFromQuery?: string | null): boolean {
  const secret = readEnv().ADMIN_STATS_SECRET?.trim();
  if (!secret || secret.length < 16) return false;

  const header = request.headers.get("authorization") ?? "";
  if (safeEqual(header, `Bearer ${secret}`)) return true;

  const key = (keyFromQuery ?? "").trim();
  return key.length > 0 && safeEqual(key, secret);
}
