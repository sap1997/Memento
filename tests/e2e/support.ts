import { createHmac } from "node:crypto";
import { expect, type APIRequestContext, type Page } from "@playwright/test";
import sharp from "sharp";
import { E2E_ENV } from "./env";

export interface ApiGift {
  publicId: string;
  editToken: string;
}

interface Envelope<T> {
  ok: boolean;
  data: T;
  error?: { code: string; message: string };
}

export const auth = (token: string) => ({ authorization: `Bearer ${token}` });

export async function apiJson<T>(res: Awaited<ReturnType<APIRequestContext["get"]>>): Promise<T> {
  const body = (await res.json()) as Envelope<T>;
  expect(body.ok, `API error ${res.status()}: ${JSON.stringify(body.error)}`).toBe(true);
  return body.data;
}

export const sampleGift = {
  occasion: "birthday",
  package: "premium",
  revealStyle: "gift",
  senderName: "Arjun",
  recipientName: "Riya",
  message: "Happy birthday, Riya! Here's to the best year yet.",
};

/** Creates a draft directly through the API (as the builder does). */
export async function createDraft(request: APIRequestContext, overrides: Record<string, unknown> = {}): Promise<ApiGift> {
  const res = await request.post("/api/gifts", { data: { ...sampleGift, ...overrides } });
  expect(res.status()).toBe(201);
  const data = await apiJson<{ publicId: string; editToken: string }>(res);
  return { publicId: data.publicId, editToken: data.editToken };
}

export async function startCheckout(request: APIRequestContext, gift: ApiGift) {
  return apiJson<{ orderId: string; amountPaise: number }>(
    await request.post(`/api/gifts/${gift.publicId}/checkout`, { headers: auth(gift.editToken) }),
  );
}

export interface SimulatedPayment {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

/** Runs the local test checkout and the normal server-side confirmation. */
export async function payForGift(request: APIRequestContext, gift: ApiGift): Promise<SimulatedPayment> {
  const session = await startCheckout(request, gift);
  const sim = await apiJson<{ status: string; response: SimulatedPayment }>(
    await request.post("/api/dev/payments/simulate", { data: { orderId: session.orderId, outcome: "success" } }),
  );
  expect(sim.status).toBe("success");
  const confirm = await request.post(`/api/gifts/${gift.publicId}/checkout/confirm`, {
    headers: auth(gift.editToken),
    data: sim.response,
  });
  expect(confirm.status()).toBe(200);
  return sim.response;
}

export async function createPaidGift(request: APIRequestContext, overrides: Record<string, unknown> = {}) {
  const gift = await createDraft(request, overrides);
  const payment = await payForGift(request, gift);
  return { ...gift, payment };
}

export function signWebhook(body: string): string {
  return createHmac("sha256", E2E_ENV.RAZORPAY_WEBHOOK_SECRET).update(body).digest("hex");
}

export async function testPhoto(): Promise<{ name: string; mimeType: string; buffer: Buffer }> {
  const buffer = await sharp({ create: { width: 900, height: 700, channels: 3, background: { r: 236, g: 140, b: 160 } } })
    .jpeg({ quality: 80 })
    .withExif({ IFD0: { Make: "E2ECam", Copyright: "private-owner" } })
    .toBuffer();
  return { name: "our-day.jpg", mimeType: "image/jpeg", buffer };
}

export async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth, `document is ${scrollWidth - clientWidth}px wider than the viewport`).toBeLessThanOrEqual(clientWidth);
}
