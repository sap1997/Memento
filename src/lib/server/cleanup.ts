import "server-only";
import { RETENTION } from "@/lib/retention";
import { services } from "./services";
import { keys } from "./storage/types";

export interface CleanupReport {
  draftsDeleted: number;
  giftsExpired: number;
  photosDeleted: number;
  uploadsDeleted: number;
}

/** Deletes abandoned drafts, scrubs expired gifts and removes stale temporary uploads. */
export async function runCleanup(now = new Date()): Promise<CleanupReport> {
  const { store, storage } = services();
  const result = await store.cleanup(now);
  await storage.delete(
    result.photoKeys.flatMap((key) => (key.endsWith(".webp") ? [key, keys.photoSmall(key)] : [key])),
  );

  const cutoff = now.getTime() - RETENTION.uploadTmpHours * 3_600_000;
  const stale = (await storage.list("tmp/")).filter((o) => o.lastModified.getTime() < cutoff).map((o) => o.key);
  await storage.delete(stale);

  return {
    draftsDeleted: result.draftsDeleted,
    giftsExpired: result.giftsExpired,
    photosDeleted: result.photoKeys.length,
    uploadsDeleted: stale.length,
  };
}
