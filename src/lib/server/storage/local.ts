import "server-only";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { hmacHex, verifyHmacHex } from "../crypto";
import { SAFE_KEY, type ObjectStorage, type PresignedUpload, type StoredObject } from "./types";

export const LOCAL_STORAGE_ROUTE = "/api/dev/storage";

/**
 * Filesystem storage for local development and automated tests. Objects are
 * served by the dev storage route using HMAC-signed, expiring URLs, mirroring
 * how R2 presigned URLs behave.
 */
export class LocalStorage implements ObjectStorage {
  readonly kind = "local" as const;
  private readonly root: string;

  constructor(dir: string, private readonly secret: string) {
    this.root = path.join(dir, "storage");
  }

  private file(key: string): string {
    if (!SAFE_KEY.test(key)) throw new Error("Unsafe storage key");
    return path.join(this.root, ...key.split("/"));
  }

  private sign(parts: (string | number)[]): string {
    return hmacHex(this.secret, `local-storage|${parts.join("|")}`);
  }

  async presignPut(key: string, contentType: string, contentLength: number, ttlSeconds: number): Promise<PresignedUpload> {
    const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
    const sig = this.sign(["PUT", key, contentType, contentLength, exp]);
    const params = new URLSearchParams({ exp: String(exp), len: String(contentLength), sig });
    return { url: `${LOCAL_STORAGE_ROUTE}/${key}?${params}`, headers: { "content-type": contentType } };
  }

  verifyPut(key: string, contentType: string, params: URLSearchParams): { ok: boolean; length: number } {
    const exp = Number(params.get("exp"));
    const length = Number(params.get("len"));
    const sig = params.get("sig") ?? "";
    const valid =
      SAFE_KEY.test(key) &&
      Number.isInteger(exp) &&
      exp >= Date.now() / 1000 &&
      Number.isInteger(length) &&
      verifyHmacHex(this.secret, `local-storage|${["PUT", key, contentType, length, exp].join("|")}`, sig);
    return { ok: valid, length };
  }

  verifyGet(key: string, params: URLSearchParams): boolean {
    const exp = Number(params.get("exp"));
    const sig = params.get("sig") ?? "";
    return (
      SAFE_KEY.test(key) &&
      Number.isInteger(exp) &&
      exp >= Date.now() / 1000 &&
      verifyHmacHex(this.secret, `local-storage|${["GET", key, exp].join("|")}`, sig)
    );
  }

  async get(key: string, maxBytes: number): Promise<Buffer | null> {
    try {
      const info = await stat(this.file(key));
      if (info.size > maxBytes) throw new RangeError("Object too large");
      return await readFile(this.file(key));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }

  async put(key: string, body: Buffer): Promise<void> {
    const file = this.file(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
  }

  async delete(keys: string[]): Promise<void> {
    await Promise.all(keys.map((key) => rm(this.file(key), { force: true })));
  }

  async signedGetUrl(key: string, ttlSeconds: number): Promise<string> {
    const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
    const params = new URLSearchParams({ exp: String(exp), sig: this.sign(["GET", key, exp]) });
    return `${LOCAL_STORAGE_ROUTE}/${key}?${params}`;
  }

  async list(prefix: string): Promise<StoredObject[]> {
    const out: StoredObject[] = [];
    const walk = async (dir: string, rel: string) => {
      let entries;
      try {
        entries = await readdir(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        const key = rel ? `${rel}/${entry.name}` : entry.name;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) await walk(full, key);
        else if (key.startsWith(prefix)) out.push({ key, lastModified: (await stat(full)).mtime });
      }
    };
    await walk(this.root, "");
    return out;
  }
}
