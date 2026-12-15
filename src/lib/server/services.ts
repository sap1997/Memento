import "server-only";
import {
  appSecret,
  dataDir,
  paymentDriver,
  payuCredentials,
  razorpayCredentials,
  readEnv,
  storageDriver,
  storeDriver,
} from "./env";
import { LocalPaymentProvider } from "./payments/local";
import { PayuProvider } from "./payments/payu";
import { RazorpayProvider } from "./payments/razorpay";
import type { PaymentProvider } from "./payments/types";
import { LocalStorage } from "./storage/local";
import { R2Storage } from "./storage/r2";
import type { ObjectStorage } from "./storage/types";
import { LocalStore } from "./store/local";
import { SupabaseStore } from "./store/supabase";
import type { GiftStore } from "./store/types";

export interface Services {
  store: GiftStore;
  storage: ObjectStorage;
  payments: PaymentProvider;
  secret: string;
}

let cached: { key: string; services: Services } | null = null;

/** Builds the configured drivers once per configuration. Throws ConfigError if a service is missing. */
export function services(): Services {
  const env = readEnv();
  const key = JSON.stringify([
    storeDriver(env),
    storageDriver(env),
    paymentDriver(env),
    dataDir(env),
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.R2_BUCKET_NAME,
    env.RAZORPAY_KEY_ID,
    env.PAYU_MERCHANT_KEY,
    env.PAYU_MODE,
    env.WISHORA_SECRET,
  ]);
  if (cached?.key === key) return cached.services;

  const dir = dataDir(env);
  const secret = appSecret(env);
  const store: GiftStore =
    storeDriver(env) === "supabase"
      ? new SupabaseStore(env.NEXT_PUBLIC_SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!)
      : new LocalStore(dir);
  const storage: ObjectStorage =
    storageDriver(env) === "r2"
      ? new R2Storage({
          accountId: env.R2_ACCOUNT_ID!,
          accessKeyId: env.R2_ACCESS_KEY_ID!,
          secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
          bucket: env.R2_BUCKET_NAME!,
        })
      : new LocalStorage(dir, secret);
  const driver = paymentDriver(env);
  let payments: PaymentProvider;
  if (driver === "payu") {
    payments = new PayuProvider(payuCredentials(env));
  } else if (driver === "razorpay") {
    const creds = razorpayCredentials(env);
    payments = new RazorpayProvider(creds.keyId, creds.keySecret);
  } else {
    payments = new LocalPaymentProvider(dir, razorpayCredentials(env).keyId);
  }

  const built = { store, storage, payments, secret };
  cached = { key, services: built };
  return built;
}
