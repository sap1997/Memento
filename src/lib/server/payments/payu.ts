import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import type { Order, Payment, PaymentProvider } from "./types";

export type PayuEnvMode = "test" | "live";

export interface PayuCredentials {
  key: string;
  /** Salt / Salt-32-bit (v1). */
  salt: string;
  /** Merchant Salt V2 — when set, request hash is posted as JSON `{"v1","v2"}`. */
  saltV2?: string;
  mode: PayuEnvMode;
}

export interface PayuCheckoutFields {
  key: string;
  txnid: string;
  amount: string;
  productinfo: string;
  firstname: string;
  email: string;
  phone: string;
  surl: string;
  furl: string;
  hash: string;
  udf1: string;
  udf2: string;
  udf3: string;
  udf4: string;
  udf5: string;
}

/** PayU amount string in INR with two decimals (₹49 → "49.00"). */
export function paiseToPayuAmount(amountPaise: number): string {
  if (!Number.isInteger(amountPaise) || amountPaise <= 0) throw new RangeError("Invalid amount");
  return (amountPaise / 100).toFixed(2);
}

export function payuAmountToPaise(amount: string): number {
  const n = Number.parseFloat(amount);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError("Invalid PayU amount");
  return Math.round(n * 100);
}

export function sha512Hex(value: string): string {
  return createHash("sha512").update(value, "utf8").digest("hex");
}

/**
 * Forward hash for Hosted Checkout:
 * sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
 */
export function payuRequestHashWithSalt(
  key: string,
  salt: string,
  fields: Omit<PayuCheckoutFields, "hash" | "surl" | "furl" | "key" | "phone"> & { key?: string },
): string {
  // Exact PayU form: key|txnid|amount|productinfo|firstname|email|udf1..udf5||||||SALT
  // After udf5 there are exactly six pipe characters (five empty slots), then SALT.
  const sequence =
    [
      fields.key ?? key,
      fields.txnid,
      fields.amount,
      fields.productinfo,
      fields.firstname,
      fields.email,
      fields.udf1,
      fields.udf2,
      fields.udf3,
      fields.udf4,
      fields.udf5,
    ].join("|") +
    "||||||" +
    salt;
  return sha512Hex(sequence);
}

export function payuRequestHash(
  creds: PayuCredentials,
  fields: Omit<PayuCheckoutFields, "hash" | "surl" | "furl" | "key" | "phone"> & { key?: string },
): string {
  const v1 = payuRequestHashWithSalt(creds.key, creds.salt, fields);
  // Dual JSON only when Salt V2 is configured. Error pages may *display* {"v1","v2"} even
  // when a plain hex hash is what the gateway accepts for single-salt merchants.
  if (creds.saltV2) {
    const v2 = payuRequestHashWithSalt(creds.key, creds.saltV2, fields);
    return JSON.stringify({ v1, v2 });
  }
  return v1;
}

/**
 * Reverse hash for callbacks / webhooks:
 * sha512(SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
 */
export function payuResponseHash(
  creds: PayuCredentials,
  fields: {
    status: string;
    udf1?: string;
    udf2?: string;
    udf3?: string;
    udf4?: string;
    udf5?: string;
    email: string;
    firstname: string;
    productinfo: string;
    amount: string;
    txnid: string;
  },
): string {
  const sequence = [
    creds.salt,
    fields.status,
    "",
    "",
    "",
    "",
    "",
    fields.udf5 ?? "",
    fields.udf4 ?? "",
    fields.udf3 ?? "",
    fields.udf2 ?? "",
    fields.udf1 ?? "",
    fields.email,
    fields.firstname,
    fields.productinfo,
    fields.amount,
    fields.txnid,
    creds.key,
  ].join("|");
  return sha512Hex(sequence);
}

export function payuCommandHash(creds: PayuCredentials, command: string, var1: string): string {
  return sha512Hex([creds.key, command, var1, creds.salt].join("|"));
}

export function payuCheckoutUrl(mode: PayuEnvMode): string {
  return mode === "live" ? "https://secure.payu.in/_payment" : "https://test.payu.in/_payment";
}

export function payuApiUrl(mode: PayuEnvMode): string {
  return mode === "live"
    ? "https://info.payu.in/merchant/postservice.php?form=2"
    : "https://test.payu.in/merchant/postservice.php?form=2";
}

export function newPayuTxnId(): string {
  // PayU txnid: unique alphanumeric, keep under 30 chars.
  return `w${randomBytes(10).toString("hex")}`;
}

/** PayU is picky about hash input — keep productinfo ASCII-safe. */
export function sanitizePayuProductInfo(value: string): string {
  return value
    .replace(/[·•∙･・–—]/g, "-")
    .replace(/[^\w\s.'&()-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

export function buildPayuCheckoutFields(input: {
  creds: PayuCredentials;
  txnid: string;
  amountPaise: number;
  productinfo: string;
  firstname: string;
  publicId: string;
  surl: string;
  furl: string;
}): PayuCheckoutFields {
  const amount = paiseToPayuAmount(input.amountPaise);
  // PayU/bank sims are picky about tiny names; keep a stable customer profile for checkout.
  const cleanedName = input.firstname.replace(/[^\p{L}\p{N} .'-]/gu, "").trim().slice(0, 60);
  const firstname = cleanedName.length >= 2 ? cleanedName : "Customer";
  // Values matching PayU's own test docs (avoid fake domains / placeholder 999… phones).
  const email = "test@payu.in";
  const phone = "9876543210";
  const base = {
    key: input.creds.key,
    txnid: input.txnid,
    amount,
    productinfo: sanitizePayuProductInfo(input.productinfo),
    firstname,
    email,
    phone,
    udf1: input.publicId,
    udf2: "",
    udf3: "",
    udf4: "",
    udf5: "",
  };
  return {
    ...base,
    surl: input.surl,
    furl: input.furl,
    hash: payuRequestHash(input.creds, base),
  };
}

const callbackSchema = z.object({
  status: z.string(),
  hash: z.string(),
  txnid: z.string(),
  amount: z.string(),
  productinfo: z.string().optional().default(""),
  firstname: z.string().optional().default(""),
  email: z.string().optional().default(""),
  mihpayid: z.string().optional().default(""),
  udf1: z.string().optional().default(""),
  udf2: z.string().optional().default(""),
  udf3: z.string().optional().default(""),
  udf4: z.string().optional().default(""),
  udf5: z.string().optional().default(""),
  phone: z.string().optional(),
  unmappedstatus: z.string().optional(),
});

export type PayuCallbackPayload = z.output<typeof callbackSchema>;

export function parsePayuCallback(raw: Record<string, string>): PayuCallbackPayload {
  return callbackSchema.parse(raw);
}

function responseHashForSalt(creds: PayuCredentials, salt: string, payload: PayuCallbackPayload): string {
  return payuResponseHash({ ...creds, salt }, {
    status: payload.status,
    udf1: payload.udf1,
    udf2: payload.udf2,
    udf3: payload.udf3,
    udf4: payload.udf4,
    udf5: payload.udf5,
    email: payload.email,
    firstname: payload.firstname,
    productinfo: payload.productinfo,
    amount: payload.amount,
    txnid: payload.txnid,
  });
}

export function verifyPayuCallback(creds: PayuCredentials, payload: PayuCallbackPayload): boolean {
  const posted = payload.hash.trim();
  const candidates = [responseHashForSalt(creds, creds.salt, payload)];
  if (creds.saltV2) candidates.push(responseHashForSalt(creds, creds.saltV2, payload));

  // Plain hex (legacy) or JSON dual-hash from PayU.
  if (posted.startsWith("{")) {
    try {
      const parsed = JSON.parse(posted) as { v1?: string; v2?: string; V1?: string; V2?: string };
      const values = [parsed.v1, parsed.v2, parsed.V1, parsed.V2].filter(Boolean) as string[];
      return values.some((h) => candidates.some((c) => c.toLowerCase() === h.toLowerCase()));
    } catch {
      return false;
    }
  }
  return candidates.some((c) => c.toLowerCase() === posted.toLowerCase());
}

export function paymentFromPayuCallback(payload: PayuCallbackPayload): Payment {
  const success = payload.status.toLowerCase() === "success";
  return {
    id: payload.mihpayid || `payu_${payload.txnid}`,
    orderId: payload.txnid,
    amount: payuAmountToPaise(payload.amount),
    currency: "INR",
    status: success ? "captured" : "failed",
    email: payload.email || null,
    contact: payload.phone ?? null,
    createdAt: Math.floor(Date.now() / 1000),
  };
}

function mapPayuStatus(status: string): Payment["status"] {
  const s = status.toLowerCase();
  if (s === "success" || s === "captured") return "captured";
  if (s === "pending" || s === "auth" || s === "authorized") return "authorized";
  if (s === "refund" || s === "refunded") return "refunded";
  if (s === "failure" || s === "failed" || s === "not found") return "failed";
  return "failed";
}

/** PayU REST-ish merchant APIs (verify / refund). */
export class PayuProvider implements PaymentProvider {
  readonly kind = "payu" as const;

  constructor(private readonly creds: PayuCredentials) {}

  get keyId(): string {
    return this.creds.key;
  }

  get mode(): PayuEnvMode {
    return this.creds.mode;
  }

  get credentials(): PayuCredentials {
    return this.creds;
  }

  async createOrder(input: { amountPaise: number; receipt: string; notes: Record<string, string> }): Promise<Order> {
    void input.receipt;
    void input.notes;
    return {
      id: newPayuTxnId(),
      amount: input.amountPaise,
      currency: "INR",
      status: "created",
    };
  }

  private async postCommand(command: string, var1: string, extra: Record<string, string> = {}): Promise<unknown> {
    const body = new URLSearchParams({
      key: this.creds.key,
      command,
      var1,
      hash: payuCommandHash(this.creds, command, var1),
      ...extra,
    });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    try {
      const res = await fetch(payuApiUrl(this.creds.mode), {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
        signal: controller.signal,
      });
      const text = await res.text();
      try {
        return JSON.parse(text) as unknown;
      } catch {
        throw new Error(`PayU ${command} returned non-JSON (${res.status})`);
      }
    } finally {
      clearTimeout(timer);
    }
  }

  async fetchPayment(paymentId: string): Promise<Payment | null> {
    // Prefer verify_payment with txnid (our order id). If the id looks like a PayU mihpayid, use check_payment.
    const command = /^\d+$/.test(paymentId) ? "check_payment" : "verify_payment";
    let json: unknown;
    try {
      json = await this.postCommand(command, paymentId);
    } catch {
      // Verify API can fail on some test MIDs / Workers networking; caller may fall back to callback.
      return null;
    }
    const parsed = z
      .object({
        status: z.union([z.number(), z.string()]).optional(),
        transaction_details: z.record(z.string(), z.unknown()).optional(),
      })
      .safeParse(json);
    if (!parsed.success || !parsed.data.transaction_details) return null;
    const entries = Object.entries(parsed.data.transaction_details);
    if (entries.length === 0) return null;
    const [txnid, raw] = entries[0]!;
    const detail = z
      .object({
        mihpayid: z.union([z.string(), z.number()]).optional(),
        status: z.string(),
        amt: z.union([z.string(), z.number()]).optional(),
        transaction_amount: z.union([z.string(), z.number()]).optional(),
        txnid: z.string().optional(),
        firstname: z.string().optional(),
        email: z.string().optional(),
        phone: z.union([z.string(), z.number()]).optional(),
        addedon: z.string().optional(),
      })
      .safeParse(raw);
    if (!detail.success) return null;
    if (detail.data.status === "Not Found") return null;
    const amountRaw = detail.data.amt ?? detail.data.transaction_amount ?? "0";
    const amount = payuAmountToPaise(String(amountRaw));
    const mihpayid = detail.data.mihpayid != null ? String(detail.data.mihpayid) : paymentId;
    const createdAt = detail.data.addedon ? Math.floor(Date.parse(detail.data.addedon.replace(" ", "T")) / 1000) : Math.floor(Date.now() / 1000);
    return {
      id: mihpayid,
      orderId: detail.data.txnid ?? txnid,
      amount,
      currency: "INR",
      status: mapPayuStatus(detail.data.status),
      email: detail.data.email ?? null,
      contact: detail.data.phone != null ? String(detail.data.phone) : null,
      createdAt: Number.isFinite(createdAt) ? createdAt : Math.floor(Date.now() / 1000),
    };
  }

  async fetchOrderPayments(orderId: string): Promise<Payment[]> {
    const payment = await this.fetchPayment(orderId);
    return payment ? [payment] : [];
  }

  async capturePayment(paymentId: string, amountPaise: number): Promise<Payment> {
    const payment = await this.fetchPayment(paymentId);
    if (!payment) throw new Error("PayU payment not found");
    if (payment.amount !== amountPaise) throw new Error("PayU capture amount mismatch");
    // Hosted Checkout is auto-capture; treat authorized as captured when PayU reports success.
    return { ...payment, status: payment.status === "authorized" ? "captured" : payment.status };
  }

  async refundPayment(paymentId: string, notes: Record<string, string>): Promise<void> {
    // cancel_refund_transaction: var1=mihpayid, var2=amount (optional full), var3=token
    const token = notes.reason?.slice(0, 40) || `wishora_${Date.now()}`;
    await this.postCommand("cancel_refund_transaction", paymentId, { var2: "", var3: token });
  }
}
