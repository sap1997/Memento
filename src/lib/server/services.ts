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
  type ServerEnv,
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

let cachedStore: { key: string; store: GiftStore; secret: string } | null = null;
let cachedStorage: { key: string; storage: ObjectStorage } | null = null;
let cachedPayments: { key: string; payments: PaymentProvider } | null = null;

function storeKey(env: ServerEnv): string {
  return JSON.stringify([storeDriver(env), dataDir(env), env.NEXT_PUBLIC_SUPABASE_URL, env.WISHORA_SECRET]);
}

function storageKey(env: ServerEnv): string {
  return JSON.stringify([storageDriver(env), dataDir(env), env.R2_BUCKET_NAME, env.WISHORA_SECRET]);
}

function paymentsKey(env: ServerEnv): string {
  return JSON.stringify([
    paymentDriver(env),
    dataDir(env),
    env.RAZORPAY_KEY_ID,
    env.PAYU_MERCHANT_KEY,
    env.PAYU_MODE,
  ]);
}

function getStore(env: ServerEnv): { store: GiftStore; secret: string } {
  const key = storeKey(env);
  if (cachedStore?.key === key) return cachedStore;
  const secret = appSecret(env);
  const store: GiftStore =
    storeDriver(env) === "supabase"
      ? new SupabaseStore(env.NEXT_PUBLIC_SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!)
      : new LocalStore(dataDir(env));
  cachedStore = { key, store, secret };
  return cachedStore;
}

function getStorage(env: ServerEnv): ObjectStorage {
  const key = storageKey(env);
  if (cachedStorage?.key === key) return cachedStorage.storage;
  const storage: ObjectStorage =
    storageDriver(env) === "r2"
      ? new R2Storage({
          accountId: env.R2_ACCOUNT_ID!,
          accessKeyId: env.R2_ACCESS_KEY_ID!,
          secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
          bucket: env.R2_BUCKET_NAME!,
        })
      : new LocalStorage(dataDir(env), appSecret(env));
  cachedStorage = { key, storage };
  return storage;
}

function getPayments(env: ServerEnv): PaymentProvider {
  const key = paymentsKey(env);
  if (cachedPayments?.key === key) return cachedPayments.payments;
  const driver = paymentDriver(env);
  let payments: PaymentProvider;
  if (driver === "payu") {
    payments = new PayuProvider(payuCredentials(env));
  } else if (driver === "razorpay") {
    const creds = razorpayCredentials(env);
    payments = new RazorpayProvider(creds.keyId, creds.keySecret);
  } else {
    payments = new LocalPaymentProvider(dataDir(env), razorpayCredentials(env).keyId);
  }
  cachedPayments = { key, payments };
  return payments;
}

/**
 * Builds drivers lazily. Creating a gift only needs the store + secret; R2 and
 * PayU are initialised on first photo/checkout use so partial env setup works.
 */
export function services(): Services {
  const env = readEnv();
  const { store, secret } = getStore(env);
  return {
    store,
    secret,
    get storage() {
      return getStorage(env);
    },
    get payments() {
      return getPayments(env);
    },
  };
}
