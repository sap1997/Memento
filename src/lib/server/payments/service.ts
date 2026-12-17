import "server-only";
import { z } from "zod";
import type { CheckoutSession } from "@/lib/gift-types";
import { OCCASIONS } from "@/lib/occasions";
import { PACKAGES } from "@/lib/packages";
import { RETENTION } from "@/lib/retention";
import { track } from "../analytics";
import { sha256 } from "../crypto";
import { payuCredentials, razorpayCredentials, siteUrl } from "../env";
import { checkoutIssues, isEditable, shareUrl } from "../gifts";
import { ApiError } from "../http";
import { services } from "../services";
import type { GiftRecord, MarkPaidResult } from "../store/types";
import {
  PayuProvider,
  buildPayuCheckoutFields,
  parsePayuCallback,
  paymentFromPayuCallback,
  payuCheckoutUrl,
  verifyPayuCallback,
  type PayuCallbackPayload,
} from "./payu";
import { toPayment } from "./razorpay";
import { verifyCheckoutSignature, verifyWebhookSignature } from "./signatures";
import type { Payment } from "./types";

/** Creates (or reuses) a payment order. The amount comes from the server catalogue, never the browser. */
export async function startCheckout(gift: GiftRecord, now = new Date()): Promise<CheckoutSession> {
  if (!isEditable(gift)) throw new ApiError(409, "already_paid", "This surprise has already been paid for.");
  const issues = checkoutIssues(gift, now);
  if (issues.length > 0) {
    throw new ApiError(
      422,
      "invalid_input",
      issues[0]!.message,
      Object.fromEntries(issues.map((i) => [i.path, i.message])),
    );
  }

  const { store, payments } = services();
  const amountPaise = PACKAGES[gift.package].pricePaise;
  if (gift.amountPaise !== amountPaise) throw new ApiError(409, "price_changed", "Prices have changed. Please review your surprise again.");

  // PayU requires a fresh txnid after a failed/cancelled attempt; always mint a new one.
  const reuseOrder = payments.kind !== "payu" && gift.status === "pending_payment" ? gift.razorpayOrderId : null;
  let orderId = reuseOrder;
  if (!orderId) {
    const order = await payments.createOrder({
      amountPaise,
      receipt: `wishora_${gift.publicId}`,
      notes: { wishora_public_id: gift.publicId, package: gift.package },
    });
    if (order.amount !== amountPaise || order.currency !== "INR") throw new Error("Payment order amount mismatch");
    const updated = await store.setOrder(gift.id, order.id, amountPaise);
    if (!updated) throw new ApiError(409, "already_paid", "This surprise has already been paid for.");
    orderId = order.id;
    await store.recordPaymentEvent({ giftId: gift.id, orderId, paymentId: null, event: "order_created", amountPaise });
  }

  const description = `${PACKAGES[gift.package].name} · ${OCCASIONS[gift.occasion].name} surprise`;
  await track("checkout_started", gift.id, { package: gift.package, provider: payments.kind });

  if (payments.kind === "payu" && payments instanceof PayuProvider) {
    const returnUrl = `${siteUrl()}/api/payments/payu/return`;
    const params = buildPayuCheckoutFields({
      creds: payments.credentials,
      txnid: orderId,
      amountPaise,
      productinfo: description,
      firstname: gift.senderName,
      publicId: gift.publicId,
      surl: returnUrl,
      furl: returnUrl,
    });
    return {
      provider: "payu",
      keyId: payments.keyId,
      orderId,
      amountPaise,
      currency: "INR",
      publicId: gift.publicId,
      description,
      payu: { actionUrl: payuCheckoutUrl(payments.mode), params },
    };
  }

  return {
    provider: payments.kind === "razorpay" ? "razorpay" : "local",
    keyId: payments.keyId,
    orderId,
    amountPaise,
    currency: "INR",
    publicId: gift.publicId,
    description,
  };
}

export type SettleOutcome = MarkPaidResult | "not_captured" | "no_order";

/**
 * Applies a payment that has been verified with the gateway. Idempotent: the
 * database marks a gift paid at most once; extra payments for a paid gift are refunded.
 */
export async function settlePayment(input: Payment, source: string): Promise<SettleOutcome> {
  const { store, payments } = services();
  let payment = input;
  if (payment.status === "authorized" && payment.orderId) {
    const gift = await store.getGiftByOrderId(payment.orderId);
    if (!gift || gift.amountPaise !== payment.amount) return gift ? "amount_mismatch" : "not_found";
    payment = await payments.capturePayment(payment.id, payment.amount);
  }
  if (payment.status !== "captured") return "not_captured";
  if (!payment.orderId) return "no_order";
  if (payment.currency !== "INR") return "amount_mismatch";

  const result = await store.markPaid({
    orderId: payment.orderId,
    paymentId: payment.id,
    amountPaise: payment.amount,
    retentionDays: RETENTION.paidDays,
  });
  const gift = await store.getGiftByOrderId(payment.orderId);

  if (result !== "already_paid") {
    await store.recordPaymentEvent({
      giftId: gift?.id ?? null,
      orderId: payment.orderId,
      paymentId: payment.id,
      event: `settle_${result}`,
      amountPaise: payment.amount,
      detail: { source },
    });
  }
  if (result === "paid" && gift) {
    await track("payment_succeeded", gift.id, { package: gift.package, source });
  }
  if ((result === "duplicate" || result === "amount_mismatch") && gift) {
    // The order belongs to a Wishora gift, but this payment can't be applied: return the money.
    await payments.refundPayment(payment.id, { reason: result, wishora_public_id: gift.publicId });
    await store.recordPaymentEvent({
      giftId: gift.id,
      orderId: payment.orderId,
      paymentId: payment.id,
      event: "refund_issued",
      amountPaise: payment.amount,
      detail: { reason: result },
    });
  }
  return result;
}

/** Verifies the Checkout handler response on the server, then confirms the payment with the gateway. */
export async function confirmCheckout(
  gift: GiftRecord,
  input: { orderId: string; paymentId: string; signature: string },
): Promise<{ status: "paid"; shareUrl: string } | { status: "pending" }> {
  if (gift.status === "paid") return { status: "paid", shareUrl: shareUrl(gift.publicId) };
  if (!gift.razorpayOrderId || gift.razorpayOrderId !== input.orderId) {
    throw new ApiError(400, "order_mismatch", "That payment doesn't match this surprise.");
  }
  if (services().payments.kind === "payu") {
    throw new ApiError(400, "wrong_provider", "This surprise uses PayU checkout. Complete payment on PayU, then return here.");
  }
  const { keySecret } = razorpayCredentials();
  if (!verifyCheckoutSignature(input.orderId, input.paymentId, input.signature, keySecret)) {
    throw new ApiError(400, "invalid_signature", "We couldn't verify that payment.");
  }
  const payment = await services().payments.fetchPayment(input.paymentId);
  if (!payment || payment.orderId !== input.orderId) {
    throw new ApiError(400, "order_mismatch", "That payment doesn't match this surprise.");
  }
  if (payment.status === "failed") throw new ApiError(402, "payment_failed", "The payment didn't go through. You haven't been charged.");

  const outcome = await settlePayment(payment, "checkout_confirm");
  if (outcome === "paid" || outcome === "already_paid") return { status: "paid", shareUrl: shareUrl(gift.publicId) };
  if (outcome === "duplicate") {
    throw new ApiError(409, "duplicate_payment", "This surprise was already paid for. The extra payment has been refunded.");
  }
  if (outcome === "amount_mismatch") throw new ApiError(400, "amount_mismatch", "The payment amount didn't match. It has been refunded.");
  return { status: "pending" };
}

const reconciledAt = new Map<string, number>();

/**
 * Checks the gateway for payments on a pending order. Recovers gifts whose
 * buyer closed the browser before confirmation and whose webhook hasn't arrived yet.
 */
export async function reconcile(gift: GiftRecord): Promise<boolean> {
  if (gift.status !== "pending_payment" || !gift.razorpayOrderId) return false;
  const last = reconciledAt.get(gift.id) ?? 0;
  if (Date.now() - last < 10_000) return false;
  reconciledAt.set(gift.id, Date.now());
  const list = await services().payments.fetchOrderPayments(gift.razorpayOrderId);
  for (const payment of list) {
    if (payment.status === "captured" || payment.status === "authorized") {
      const outcome = await settlePayment(payment, "reconcile");
      if (outcome === "paid" || outcome === "already_paid") return true;
    }
  }
  return false;
}

/* ───────────────────────── Webhooks ───────────────────────── */

const webhookSchema = z.object({
  event: z.string(),
  payload: z
    .object({
      payment: z.object({ entity: z.unknown() }).optional(),
    })
    .loose(),
});

export type WebhookOutcome = { status: number; body: { ok: boolean; result: string } };

export async function handleWebhook(rawBody: string, signature: string | null, eventIdHeader: string | null): Promise<WebhookOutcome> {
  const { webhookSecret } = razorpayCredentials();
  if (!verifyWebhookSignature(rawBody, signature, webhookSecret)) {
    return { status: 400, body: { ok: false, result: "invalid_signature" } };
  }

  let parsed: z.output<typeof webhookSchema>;
  try {
    parsed = webhookSchema.parse(JSON.parse(rawBody));
  } catch {
    return { status: 400, body: { ok: false, result: "invalid_payload" } };
  }

  const { store } = services();
  const eventId = eventIdHeader && /^[A-Za-z0-9_-]{1,100}$/.test(eventIdHeader) ? eventIdHeader : `body_${sha256(rawBody)}`;
  if (await store.hasWebhookEvent(eventId)) return { status: 200, body: { ok: true, result: "duplicate_event" } };

  let result = "ignored";
  const entity = parsed.payload.payment?.entity;
  if (entity && ["payment.captured", "payment.authorized", "order.paid"].includes(parsed.event)) {
    result = await settlePayment(toPayment(entity), `webhook:${parsed.event}`);
  } else if (entity && parsed.event === "payment.failed") {
    const payment = toPayment(entity);
    const gift = payment.orderId ? await store.getGiftByOrderId(payment.orderId) : null;
    await store.recordPaymentEvent({
      giftId: gift?.id ?? null,
      orderId: payment.orderId,
      paymentId: payment.id,
      event: "payment_failed",
      amountPaise: payment.amount,
    });
    if (gift) await track("payment_failed", gift.id, { package: gift.package });
    result = "recorded_failure";
  }

  // Recorded only after successful processing, so a failed attempt can be retried by Razorpay.
  // Concurrent deliveries are safe: marking paid is atomic and runs at most once.
  const first = await store.claimWebhookEvent(eventId, parsed.event);
  return { status: 200, body: { ok: true, result: first ? result : "duplicate_event" } };
}

/* ───────────────────────── Recovery ───────────────────────── */

function contactMatches(payment: Payment, contact: string): boolean {
  const value = contact.trim().toLowerCase();
  if (value.includes("@")) return payment.email?.toLowerCase() === value;
  // Older checkouts used gift.{publicId}@…; allow recovering with that public id.
  const synthetic = /^gift[.+]([a-z0-9]+)@/i.exec(payment.email ?? "");
  if (synthetic && synthetic[1]!.toLowerCase() === value) return true;
  const digits = value.replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) return false;
  const paid = (payment.contact ?? "").replace(/\D/g, "").slice(-10);
  // Ignore PayU placeholder phone used when the payer never enters a number.
  if (paid === "9999999999") return false;
  return paid === digits;
}

/** Finds a paid gift's link from a gateway payment ID plus the email or phone used to pay. */
export async function recoverByPayment(paymentId: string, contact: string): Promise<{ publicId: string; shareUrl: string }> {
  const generic = new ApiError(404, "not_found", "We couldn't find a paid surprise matching those details.");
  const { store, payments } = services();
  const payment = await payments.fetchPayment(paymentId);
  if (!payment || !payment.orderId || !contactMatches(payment, contact)) throw generic;
  let gift = await store.getGiftByOrderId(payment.orderId);
  if (!gift) throw generic;
  if (gift.status === "pending_payment") {
    await settlePayment(payment, "recovery");
    gift = await store.getGiftByOrderId(payment.orderId);
  }
  if (!gift || gift.status !== "paid" || gift.paymentId !== payment.id) throw generic;
  return { publicId: gift.publicId, shareUrl: shareUrl(gift.publicId) };
}

/* ───────────────────────── PayU ───────────────────────── */

function formToRecord(form: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

async function settlePayuPayload(payload: PayuCallbackPayload, source: string): Promise<{
  publicId: string | null;
  outcome: SettleOutcome | "invalid_signature" | "ignored_failure";
}> {
  const creds = payuCredentials();
  if (!verifyPayuCallback(creds, payload)) {
    return { publicId: payload.udf1 || null, outcome: "invalid_signature" };
  }
  const publicId = payload.udf1 || null;
  if (payload.status.toLowerCase() !== "success") {
    const gift = await services().store.getGiftByOrderId(payload.txnid);
    await services().store.recordPaymentEvent({
      giftId: gift?.id ?? null,
      orderId: payload.txnid,
      paymentId: payload.mihpayid || null,
      event: "payment_failed",
      amountPaise: gift?.amountPaise ?? null,
      detail: { source, status: payload.status, unmappedstatus: payload.unmappedstatus ?? null },
    });
    if (gift) await track("payment_failed", gift.id, { package: gift.package, source });
    return { publicId, outcome: "ignored_failure" };
  }

  // Confirm with PayU when possible; fall back to signed callback if verify is unavailable.
  let verified: Payment | null = null;
  try {
    verified = await services().payments.fetchPayment(payload.txnid);
  } catch (error) {
    console.error("[wishora] PayU verify failed; using callback payload:", error);
  }
  const payment =
    verified?.status === "captured" || verified?.status === "authorized"
      ? verified
      : paymentFromPayuCallback(payload);
  const outcome = await settlePayment(payment, source);
  return { publicId, outcome };
}

/** PayU POSTs cross-site; HTML redirect is more reliable than 303 alone on some Workers setups. */
function payuBrowserRedirect(path: string): Response {
  const absolute = path.startsWith("http") ? path : `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  const safe = absolute.replace(/"/g, "&quot;");
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta http-equiv="refresh" content="0;url=${safe}"/><title>Continuing…</title></head><body><p><a href="${safe}">Continue to Wishora</a></p></body></html>`;
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      refresh: `0;url=${absolute}`,
    },
  });
}

/**
 * Browser return URL for PayU Hosted Checkout (surl and furl). Verifies the
 * reverse hash, settles when successful, then redirects the sender.
 */
export async function handlePayuReturn(form: FormData): Promise<Response> {
  try {
    let payload: PayuCallbackPayload;
    try {
      payload = parsePayuCallback(formToRecord(form));
    } catch {
      return payuBrowserRedirect("/create?checkout=invalid");
    }

    const { publicId, outcome } = await settlePayuPayload(payload, "payu_return");
    if (outcome === "invalid_signature") {
      return payuBrowserRedirect("/create?checkout=invalid");
    }
    const targetId = publicId || (await services().store.getGiftByOrderId(payload.txnid))?.publicId;
    if (!targetId) return payuBrowserRedirect("/create?checkout=missing");

    if (outcome === "paid" || outcome === "already_paid") {
      return payuBrowserRedirect(`/s/${targetId}?checkout=paid`);
    }
    if (outcome === "ignored_failure") {
      return payuBrowserRedirect(`/s/${targetId}?checkout=failed`);
    }
    if (outcome === "duplicate" || outcome === "amount_mismatch") {
      return payuBrowserRedirect(`/s/${targetId}?checkout=error`);
    }
    return payuBrowserRedirect(`/s/${targetId}?checkout=pending`);
  } catch (error) {
    console.error("[wishora] PayU return failed:", error);
    return payuBrowserRedirect("/create?checkout=error");
  }
}

/** Server-to-server PayU webhook (form or JSON). */
export async function handlePayuWebhook(request: Request): Promise<WebhookOutcome> {
  const contentType = request.headers.get("content-type") ?? "";
  let record: Record<string, string> = {};
  try {
    if (contentType.includes("application/json")) {
      const json = (await request.json()) as Record<string, unknown>;
      for (const [k, v] of Object.entries(json)) if (v != null) record[k] = String(v);
    } else {
      record = formToRecord(await request.formData());
    }
  } catch {
    return { status: 400, body: { ok: false, result: "invalid_payload" } };
  }

  let payload: PayuCallbackPayload;
  try {
    payload = parsePayuCallback(record);
  } catch {
    return { status: 400, body: { ok: false, result: "invalid_payload" } };
  }

  const eventId = `payu_${payload.txnid}_${payload.mihpayid || payload.status}_${payload.hash.slice(0, 16)}`;
  const { store } = services();
  if (await store.hasWebhookEvent(eventId)) return { status: 200, body: { ok: true, result: "duplicate_event" } };

  const { outcome } = await settlePayuPayload(payload, "payu_webhook");
  if (outcome === "invalid_signature") return { status: 400, body: { ok: false, result: "invalid_signature" } };

  const first = await store.claimWebhookEvent(eventId, `payu_${payload.status}`);
  return { status: 200, body: { ok: true, result: first ? String(outcome) : "duplicate_event" } };
}
