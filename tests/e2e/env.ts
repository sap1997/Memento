export const E2E_PORT = Number(process.env.E2E_PORT ?? 3100);
export const E2E_BASE_URL = `http://localhost:${E2E_PORT}`;

/**
 * The e2e server runs a production build with the local drivers (file database,
 * filesystem photo storage, simulated test checkout). These are fixed test
 * values, not real credentials. Data is reset on every server start.
 */
export const E2E_ENV = {
  WISHORA_LOCAL_MODE: "1",
  WISHORA_DATA_DIR: ".data/e2e",
  WISHORA_DISABLE_RATE_LIMITS: "1",
  WISHORA_SECRET: "e2e-only-secret-not-for-production-0123456789",
  RAZORPAY_WEBHOOK_SECRET: "e2e-only-webhook-secret",
  CRON_SECRET: "e2e-only-cron-secret",
  NEXT_PUBLIC_SITE_URL: E2E_BASE_URL,
};
