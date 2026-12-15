import "server-only";
import { AwsClient, AwsV4Signer } from "aws4fetch";
import type { ObjectStorage, PresignedUpload, StoredObject } from "./types";

interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
}

/** Cloudflare R2 through its S3-compatible API, signed with SigV4. The bucket stays private. */
export class R2Storage implements ObjectStorage {
  readonly kind = "r2" as const;
  private readonly client: AwsClient;
  private readonly base: string;

  constructor(private readonly config: R2Config) {
    this.client = new AwsClient({
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
      service: "s3",
      region: "auto",
    });
    this.base = `https://${config.accountId}.r2.cloudflarestorage.com/${config.bucket}`;
  }

  private url(key: string): string {
    return `${this.base}/${key.split("/").map(encodeURIComponent).join("/")}`;
  }

  async presignPut(key: string, contentType: string, contentLength: number, ttlSeconds: number): Promise<PresignedUpload> {
    const headers = { "content-type": contentType, "content-length": String(contentLength) };
    const signer = new AwsV4Signer({
      method: "PUT",
      url: `${this.url(key)}?X-Amz-Expires=${ttlSeconds}`,
      headers,
      accessKeyId: this.config.accessKeyId,
      secretAccessKey: this.config.secretAccessKey,
      service: "s3",
      region: "auto",
      signQuery: true,
      // Signs Content-Type and Content-Length so the URL accepts only the declared file.
      allHeaders: true,
    });
    const signed = await signer.sign();
    return { url: signed.url.toString(), headers: { "content-type": contentType } };
  }

  async get(key: string, maxBytes: number): Promise<Buffer | null> {
    const res = await this.client.fetch(this.url(key), { method: "GET" });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`R2 GET failed with ${res.status}`);
    if (Number(res.headers.get("content-length") ?? 0) > maxBytes) {
      await res.body?.cancel();
      throw new RangeError("Object too large");
    }
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.byteLength > maxBytes) throw new RangeError("Object too large");
    return buffer;
  }

  async put(key: string, body: Buffer, contentType: string): Promise<void> {
    const res = await this.client.fetch(this.url(key), {
      method: "PUT",
      body: new Uint8Array(body),
      headers: { "content-type": contentType, "cache-control": "private, max-age=31536000, immutable" },
    });
    if (!res.ok) throw new Error(`R2 PUT failed with ${res.status}`);
  }

  async delete(keys: string[]): Promise<void> {
    await Promise.all(
      keys.map(async (key) => {
        const res = await this.client.fetch(this.url(key), { method: "DELETE" });
        if (!res.ok && res.status !== 404) throw new Error(`R2 DELETE failed with ${res.status}`);
      }),
    );
  }

  async signedGetUrl(key: string, ttlSeconds: number): Promise<string> {
    const signer = new AwsV4Signer({
      method: "GET",
      url: `${this.url(key)}?X-Amz-Expires=${ttlSeconds}`,
      accessKeyId: this.config.accessKeyId,
      secretAccessKey: this.config.secretAccessKey,
      service: "s3",
      region: "auto",
      signQuery: true,
    });
    return (await signer.sign()).url.toString();
  }

  async list(prefix: string): Promise<StoredObject[]> {
    const out: StoredObject[] = [];
    let token: string | undefined;
    do {
      const params = new URLSearchParams({ "list-type": "2", prefix, "max-keys": "1000" });
      if (token) params.set("continuation-token", token);
      const res = await this.client.fetch(`${this.base}?${params}`, { method: "GET" });
      if (!res.ok) throw new Error(`R2 LIST failed with ${res.status}`);
      const xml = await res.text();
      for (const match of xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
        const body = match[1] ?? "";
        const key = /<Key>([\s\S]*?)<\/Key>/.exec(body)?.[1];
        const modified = /<LastModified>([\s\S]*?)<\/LastModified>/.exec(body)?.[1];
        if (key && modified) out.push({ key: decodeXml(key), lastModified: new Date(modified) });
      }
      token = /<IsTruncated>true<\/IsTruncated>/.test(xml)
        ? /<NextContinuationToken>([\s\S]*?)<\/NextContinuationToken>/.exec(xml)?.[1]
        : undefined;
    } while (token);
    return out;
  }
}

function decodeXml(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}
