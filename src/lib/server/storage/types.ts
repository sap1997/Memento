export interface PresignedUpload {
  url: string;
  headers: Record<string, string>;
}

export interface StoredObject {
  key: string;
  lastModified: Date;
}

export interface ObjectStorage {
  readonly kind: "r2" | "local";
  /** A URL the browser can PUT exactly one object of this type and size to. */
  presignPut(key: string, contentType: string, contentLength: number, ttlSeconds: number): Promise<PresignedUpload>;
  /** Reads an object, refusing anything larger than `maxBytes`. Returns null if missing. */
  get(key: string, maxBytes: number): Promise<Buffer | null>;
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  delete(keys: string[]): Promise<void>;
  /** A short-lived URL that lets anyone holding it read one private object. */
  signedGetUrl(key: string, ttlSeconds: number): Promise<string>;
  list(prefix: string): Promise<StoredObject[]>;
}

/** Object key layout. IDs are UUIDs, so keys never contain user input. */
export const keys = {
  upload: (giftId: string, uploadId: string) => `tmp/${giftId}/${uploadId}`,
  photo: (giftId: string, photoId: string) => `gifts/${giftId}/${photoId}.webp`,
  photoSmall: (photoKey: string) => photoKey.replace(/\.webp$/, "-sm.webp"),
  audio: (giftId: string, audioId: string) => `gifts/${giftId}/${audioId}.m4a`,
};

export const SAFE_KEY =
  /^(tmp\/[0-9a-f-]{36}\/[0-9a-f-]{36}|gifts\/[0-9a-f-]{36}\/[0-9a-f-]{36}(-sm)?\.webp|gifts\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.m4a)$/;
