import "server-only";
import path from "node:path";
import { z } from "zod";

/** Thrown when a required external service is not configured. Mapped to HTTP 503. */
export class ConfigError extends Error {
  override name = "ConfigError";
}

const optional = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() ? v.trim() : undefined));

const schema = z.object({
  NODE_ENV: optional,
  NEXT_PUBLIC_SITE_URL: optional,
  NEXT_PUBLIC_SUPABASE_URL: optional,
  SUPABASE_SERVICE_ROLE_KEY: optional,
  R2_ACCOUNT_ID: optional,
  R2_ACCESS_KEY_ID: optional,
  R2_SECRET_ACCESS_KEY: optional,
  R2_BUCKET_NAME: optional,
  RAZORPAY_KEY_ID: optional,
  RAZORPAY_KEY_SECRET: optional,
  RAZORPAY_WEBHOOK_SECRET: optional,
  PAYU_MERCHANT_KEY: optional,
  PAYU_MERCHANT_SALT: optional,
  /** Optional Merchant Salt V2 — enables dual JSON hash `{"v1","v2"}`. */
  PAYU_MERCHANT_SALT_V2: optional,
  /** `test` (default) or `live`. */
  PAYU_MODE: optional,
  WISHORA_SECRET: optional,
  WISHORA_LOCAL_MODE: optional,
  WISHORA_DATA_DIR: optional,
  WISHORA_DISABLE_RATE_LIMITS: optional,
  CRON_SECRET: optional,
});

export type ServerEnv = z.output<typeof schema>;

const DEV_SECRET = "wishora-local-development-secret-do-not-use-in-production";
export const LOCAL_KEY_ID = "rzp_test_wishora_local";
export const LOCAL_KEY_SECRET = "wishora-local-key-secret";
export const LOCAL_WEBHOOK_SECRET = "wishora-local-webhook-secret";

export function readEnv(): ServerEnv {
  return schema.parse(process.env);
}

/**
 * Local drivers (file-backed database, storage and simulated checkout) are for
 * development and automated tests only. They are refused in production unless
 * explicitly enabled with WISHORA_LOCAL_MODE=1 (used by the e2e test server).
 */
export function localModeAllowed(env: ServerEnv = readEnv()): boolean {
  return env.NODE_ENV !== "production" || env.WISHORA_LOCAL_MODE === "1";
}

export type StoreDriver = "supabase" | "local";
export type StorageDriver = "r2" | "local";
export type PaymentDriver = "payu" | "razorpay" | "local";

export function storeDriver(env: ServerEnv = readEnv()): StoreDriver {
  if (env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) return "supabase";
  if (localModeAllowed(env)) return "local";
  throw new ConfigError("Database is not configured (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).");
}

export function storageDriver(env: ServerEnv = readEnv()): StorageDriver {
  if (env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET_NAME) return "r2";
  if (localModeAllowed(env)) return "local";
  throw new ConfigError("Photo storage is not configured (R2_* variables).");
}

export function paymentDriver(env: ServerEnv = readEnv()): PaymentDriver {
  if (env.PAYU_MERCHANT_KEY && env.PAYU_MERCHANT_SALT) return "payu";
  if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET && env.RAZORPAY_WEBHOOK_SECRET) return "razorpay";
  if (localModeAllowed(env)) return "local";
  throw new ConfigError(
    "Payments are not configured. Set PAYU_MERCHANT_KEY + PAYU_MERCHANT_SALT (or Razorpay keys).",
  );
}

/** HMAC secret for upload tokens, visitor hashing and local signed URLs. */
export function appSecret(env: ServerEnv = readEnv()): string {
  if (env.WISHORA_SECRET && env.WISHORA_SECRET.length >= 32) return env.WISHORA_SECRET;
  if (localModeAllowed(env)) return env.WISHORA_SECRET ?? DEV_SECRET;
  throw new ConfigError("WISHORA_SECRET must be set to at least 32 random characters.");
}

export function siteUrl(env: ServerEnv = readEnv()): string {
  return (env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

export function dataDir(env: ServerEnv = readEnv()): string {
  // Local drivers only; keep the data directory out of deployment file tracing.
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), env.WISHORA_DATA_DIR ?? ".data/local");
}

export function rateLimitsDisabled(env: ServerEnv = readEnv()): boolean {
  return localModeAllowed(env) && env.WISHORA_DISABLE_RATE_LIMITS === "1";
}

export function razorpayCredentials(env: ServerEnv = readEnv()) {
  if (paymentDriver(env) === "razorpay") {
    return {
      keyId: env.RAZORPAY_KEY_ID!,
      keySecret: env.RAZORPAY_KEY_SECRET!,
      webhookSecret: env.RAZORPAY_WEBHOOK_SECRET!,
    };
  }
  return {
    keyId: LOCAL_KEY_ID,
    keySecret: env.RAZORPAY_KEY_SECRET ?? LOCAL_KEY_SECRET,
    webhookSecret: env.RAZORPAY_WEBHOOK_SECRET ?? LOCAL_WEBHOOK_SECRET,
  };
}

export function payuCredentials(env: ServerEnv = readEnv()) {
  if (paymentDriver(env) !== "payu") {
    throw new ConfigError("PayU is not the active payment driver.");
  }
  const mode = env.PAYU_MODE === "live" ? "live" : "test";
  const saltV2 = env.PAYU_MERCHANT_SALT_V2?.trim();
  return {
    key: env.PAYU_MERCHANT_KEY!.trim(),
    // Must be Salt / Salt-32-bit for this exact merchant key (test vs live).
    salt: env.PAYU_MERCHANT_SALT!.trim(),
    ...(saltV2 ? { saltV2 } : {}),
    mode: mode as "test" | "live",
  };
}
