import "server-only";
import { ConfigError } from "@/lib/server/env";
import type { ObjectStorage, PresignedUpload, StoredObject } from "./types";

const MSG = "Photo storage is not configured (R2_* variables).";

/** Placeholder so create/draft can run before R2 is wired; any real I/O throws ConfigError. */
export class UnconfiguredStorage implements ObjectStorage {
  readonly kind = "local" as const;

  private fail(): never {
    throw new ConfigError(MSG);
  }

  presignPut(): Promise<PresignedUpload> {
    return this.fail();
  }
  get(): Promise<Buffer | null> {
    return this.fail();
  }
  put(): Promise<void> {
    return this.fail();
  }
  async delete(): Promise<void> {
    // No-op: nothing was stored without R2.
  }
  signedGetUrl(): Promise<string> {
    return this.fail();
  }
  list(): Promise<StoredObject[]> {
    return this.fail();
  }
}
