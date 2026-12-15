import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll } from "vitest";

const CLEARED = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
  "RAZORPAY_KEY_ID",
  "RAZORPAY_KEY_SECRET",
  "RAZORPAY_WEBHOOK_SECRET",
  "WISHORA_SECRET",
];

/** Points the app at fresh local drivers in a temp directory. Call at the top of a test file. */
export function setupLocalDrivers({ rateLimits = false } = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "wishora-test-"));
  for (const key of CLEARED) delete process.env[key];
  process.env.WISHORA_DATA_DIR = dir;
  process.env.NEXT_PUBLIC_SITE_URL = "https://wishora.test";
  if (rateLimits) delete process.env.WISHORA_DISABLE_RATE_LIMITS;
  else process.env.WISHORA_DISABLE_RATE_LIMITS = "1";
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

type Handler<P> = (request: Request, ctx: { params: Promise<P> }) => Promise<Response>;

interface CallOptions<P> {
  method?: string;
  body?: unknown;
  rawBody?: string | Uint8Array;
  token?: string;
  headers?: Record<string, string>;
  params?: P;
  url?: string;
  ip?: string;
}

export interface CallResult {
  status: number;
  json: { ok: boolean; data?: unknown; error?: { code: string; message: string; fields?: Record<string, string> } } & Record<string, unknown>;
  text: string;
  headers: Headers;
}

/** Invokes a Next.js route handler directly with a real Request. */
export async function call<P = Record<string, never>>(handler: Handler<P>, options: CallOptions<P> = {}): Promise<CallResult> {
  const headers: Record<string, string> = {
    "x-forwarded-for": options.ip ?? "203.0.113.7",
    "user-agent": "vitest",
    ...options.headers,
  };
  if (options.token) headers.authorization = `Bearer ${options.token}`;
  let body: BodyInit | undefined;
  if (options.rawBody !== undefined) body = options.rawBody as BodyInit;
  else if (options.body !== undefined) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(options.body);
  }
  const request = new Request(options.url ?? "https://wishora.test/api/test", {
    method: options.method ?? "GET",
    headers,
    body,
  });
  const response = await handler(request, { params: Promise.resolve((options.params ?? {}) as P) });
  const text = await response.text();
  let json: CallResult["json"];
  try {
    json = JSON.parse(text) as CallResult["json"];
  } catch {
    json = { ok: false };
  }
  return { status: response.status, json, text, headers: response.headers };
}

export function data<T>(result: CallResult): T {
  if (!result.json.ok) throw new Error(`Expected ok response, got ${result.status}: ${result.text}`);
  return result.json.data as T;
}
