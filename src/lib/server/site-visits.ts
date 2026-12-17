import "server-only";
import { z } from "zod";
import { utcDay, visitorHash } from "./analytics";
import { services } from "./services";

const pathSchema = z
  .string()
  .trim()
  .min(1)
  .max(512)
  .regex(/^\/[A-Za-z0-9/_~.-]*$/, "invalid path");

/** Normalize and validate a pathname for site visit logging. */
export function normalizeVisitPath(raw: string): string | null {
  const parsed = pathSchema.safeParse(raw);
  if (!parsed.success) return null;
  let path = parsed.data;
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  if (path.startsWith("/admin")) return null;
  if (path.startsWith("/api")) return null;
  // Gift recipient/sender flows are counted separately via gift_views / analytics.
  if (path === "/g" || path.startsWith("/g/")) return null;
  if (path === "/s" || path.startsWith("/s/")) return null;
  return path;
}

/** Record a site visit. Failures are swallowed so beacons never break the page. */
export async function recordSiteVisitQuietly(request: Request, rawPath: string): Promise<boolean> {
  try {
    const path = normalizeVisitPath(rawPath);
    if (!path) return false;
    const day = utcDay();
    const { store } = services();
    return await store.recordSiteVisit(visitorHash(request, day), day, path);
  } catch (error) {
    console.error("[wishora] site visit failed:", error);
    return false;
  }
}
