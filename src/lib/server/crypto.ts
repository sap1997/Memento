import "server-only";
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";

/** Public gift identifiers: 16 URL-safe characters from 96 random bits. */
export const PUBLIC_ID_LENGTH = 16;
const PUBLIC_ID_PATTERN = /^[A-Za-z0-9_-]{16}$/;

export function newPublicId(): string {
  return randomBytes(12).toString("base64url");
}

export function isValidPublicId(value: string): boolean {
  return PUBLIC_ID_PATTERN.test(value);
}

/** Sender edit tokens: 256 random bits. Only a SHA-256 hash is stored. */
export function newEditToken(): string {
  return randomBytes(32).toString("base64url");
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function hmacHex(secret: string, value: string): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function verifyHmacHex(secret: string, value: string, signature: string): boolean {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  return safeEqual(hmacHex(secret, value), signature.toLowerCase());
}

export { randomUUID };
