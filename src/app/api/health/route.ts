import { getCloudflareContext } from "@opennextjs/cloudflare";
import { appSecret, readEnv, siteUrl, storeDriver, supabaseUrl } from "@/lib/server/env";
import { ok, route } from "@/lib/server/http";

const KEYS = [
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "WISHORA_SECRET",
  "CRON_SECRET",
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
  "PAYU_MERCHANT_KEY",
  "PAYU_MERCHANT_SALT",
] as const;

/** Public config probe for deploy debugging. Never returns secret values. */
export const GET = route(async () => {
  const processPresent: Record<string, boolean> = {};
  for (const key of KEYS) {
    const value = process.env[key];
    processPresent[key] = typeof value === "string" && value.trim().length > 0;
  }

  let cfPresent: Record<string, boolean> = {};
  let cfError: string | null = null;
  try {
    const cfEnv = getCloudflareContext().env as Record<string, unknown> | undefined;
    for (const key of KEYS) {
      const value = cfEnv?.[key];
      cfPresent[key] = typeof value === "string" && value.trim().length > 0;
    }
  } catch (error) {
    cfError = error instanceof Error ? error.message : "cf_context_failed";
  }

  let store: string = "error";
  let storeError: string | null = null;
  let secretOk = false;
  let secretError: string | null = null;
  try {
    store = storeDriver(readEnv());
  } catch (error) {
    storeError = error instanceof Error ? error.message : "store_failed";
  }
  try {
    secretOk = appSecret(readEnv()).length >= 32;
  } catch (error) {
    secretError = error instanceof Error ? error.message : "secret_failed";
  }

  const env = readEnv();
  return ok({
    siteUrl: siteUrl(env),
    supabaseUrl: supabaseUrl(env) ? "set" : "missing",
    processPresent,
    cfPresent,
    cfError,
    store,
    storeError,
    secretOk,
    secretError,
  });
});
