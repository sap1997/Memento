import "server-only";
import { z } from "zod";
import type { Order, Payment, PaymentProvider } from "./types";

const API = "https://api.razorpay.com/v1";

const paymentSchema = z.object({
  id: z.string(),
  order_id: z.string().nullable().optional(),
  amount: z.number(),
  currency: z.string(),
  status: z.enum(["created", "authorized", "captured", "refunded", "failed"]),
  email: z.string().nullable().optional(),
  contact: z.union([z.string(), z.number()]).nullable().optional(),
  created_at: z.number(),
});

const orderSchema = z.object({ id: z.string(), amount: z.number(), currency: z.string(), status: z.string() });

export function toPayment(raw: unknown): Payment {
  const p = paymentSchema.parse(raw);
  return {
    id: p.id,
    orderId: p.order_id ?? null,
    amount: p.amount,
    currency: p.currency,
    status: p.status,
    email: p.email ?? null,
    contact: p.contact === null || p.contact === undefined ? null : String(p.contact),
    createdAt: p.created_at,
  };
}

/** Razorpay REST API client using server-side key credentials only. */
export class RazorpayProvider implements PaymentProvider {
  readonly kind = "razorpay" as const;
  private readonly auth: string;

  constructor(readonly keyId: string, keySecret: string) {
    this.auth = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
  }

  private async call(method: "GET" | "POST", path: string, body?: unknown): Promise<{ status: number; json: unknown }> {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: { authorization: this.auth, ...(body ? { "content-type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const json: unknown = await res.json().catch(() => null);
    return { status: res.status, json };
  }

  private async ok(method: "GET" | "POST", path: string, body?: unknown): Promise<unknown> {
    const { status, json } = await this.call(method, path, body);
    if (status < 200 || status >= 300) {
      const description = z.object({ error: z.object({ description: z.string() }) }).safeParse(json);
      throw new Error(`Razorpay ${method} ${path.split("/")[1]} failed (${status}): ${description.success ? description.data.error.description : "unknown error"}`);
    }
    return json;
  }

  async createOrder(input: { amountPaise: number; receipt: string; notes: Record<string, string> }): Promise<Order> {
    return orderSchema.parse(
      await this.ok("POST", "/orders", {
        amount: input.amountPaise,
        currency: "INR",
        receipt: input.receipt.slice(0, 40),
        notes: input.notes,
      }),
    );
  }

  async fetchPayment(paymentId: string): Promise<Payment | null> {
    const { status, json } = await this.call("GET", `/payments/${encodeURIComponent(paymentId)}`);
    if (status === 400 || status === 404) return null;
    if (status < 200 || status >= 300) throw new Error(`Razorpay fetch payment failed (${status})`);
    return toPayment(json);
  }

  async fetchOrderPayments(orderId: string): Promise<Payment[]> {
    const json = await this.ok("GET", `/orders/${encodeURIComponent(orderId)}/payments`);
    const items = z.object({ items: z.array(z.unknown()) }).parse(json).items;
    return items.map(toPayment);
  }

  async capturePayment(paymentId: string, amountPaise: number): Promise<Payment> {
    return toPayment(
      await this.ok("POST", `/payments/${encodeURIComponent(paymentId)}/capture`, { amount: amountPaise, currency: "INR" }),
    );
  }

  async refundPayment(paymentId: string, notes: Record<string, string>): Promise<void> {
    await this.ok("POST", `/payments/${encodeURIComponent(paymentId)}/refund`, { notes });
  }
}
