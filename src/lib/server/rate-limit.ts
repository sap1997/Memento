import "server-only";
import { hmacHex } from "./crypto";
import { rateLimitsDisabled } from "./env";
import { ApiError, clientIp } from "./http";
import { services } from "./services";

export const RATE_LIMITS = {
  createGift: { limit: 10, windowSeconds: 3600 },
  updateGift: { limit: 120, windowSeconds: 3600 },
  checkout: { limit: 20, windowSeconds: 3600 },
  presign: { limit: 30, windowSeconds: 3600 },
  events: { limit: 60, windowSeconds: 60 },
  recover: { limit: 5, windowSeconds: 900 },
  view: { limit: 30, windowSeconds: 60 },
  siteVisit: { limit: 60, windowSeconds: 60 },
} as const;

export type RateLimitName = keyof typeof RATE_LIMITS;

/** Throws 429 when the caller exceeded the limit. IPs are stored only as keyed hashes. */
export async function enforceRateLimit(name: RateLimitName, request: Request, scope = ""): Promise<void> {
  if (rateLimitsDisabled()) return;
  const { store, secret } = services();
  const { limit, windowSeconds } = RATE_LIMITS[name];
  const who = hmacHex(secret, `ip|${clientIp(request)}`).slice(0, 32);
  const result = await store.rateLimit(`${name}:${scope}:${who}`, limit, windowSeconds);
  if (!result.allowed) {
    throw new ApiError(429, "rate_limited", "You're doing that a little too often. Please wait a moment and try again.");
  }
}
