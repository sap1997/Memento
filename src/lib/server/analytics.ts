import "server-only";
import { hmacHex } from "./crypto";
import { clientIp } from "./http";
import { services } from "./services";
import type { AnalyticsEventName, AnalyticsProps } from "./store/types";

/** Records an analytics event. Analytics must never break a user flow, so failures are logged and swallowed. */
export async function track(name: AnalyticsEventName, giftId: string | null, props: AnalyticsProps = {}): Promise<void> {
  try {
    await services().store.recordAnalytics(name, giftId, props);
  } catch (error) {
    console.error("[wishora] analytics failed:", name, error);
  }
}

/**
 * A daily-rotating, keyed hash of IP and user agent used only to de-duplicate
 * views. It cannot be reversed and can't link the same visitor across days.
 */
export function visitorHash(request: Request, day: string): string {
  const ua = request.headers.get("user-agent") ?? "";
  return hmacHex(services().secret, `visitor|${day}|${clientIp(request)}|${ua}`);
}

export function utcDay(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}
