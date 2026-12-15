import { describe, expect, it, vi } from "vitest";
import { GET as getRoute } from "@/app/api/gifts/[id]/route";
import { POST as simulateRoute } from "@/app/api/dev/payments/simulate/route";
import { POST as webhookRoute } from "@/app/api/webhooks/razorpay/route";
import type { SenderGiftView } from "@/lib/gift-types";
import { razorpayCredentials } from "@/lib/server/env";
import { webhookSignature } from "@/lib/server/payments/signatures";
import { services } from "@/lib/server/services";
import { call, data, setupLocalDrivers } from "./helpers";
import { confirm, createDraft, createPaidGift, localPayments, simulatePayment, startCheckout } from "./flow";

setupLocalDrivers();

function webhookBody(event: string, payment: { id: string; orderId: string | null; amount: number; status: string }) {
  return JSON.stringify({
    entity: "event",
    event,
    payload: {
      payment: {
        entity: {
          id: payment.id,
          order_id: payment.orderId,
          amount: payment.amount,
          currency: "INR",
          status: payment.status,
          email: "buyer@example.com",
          contact: "+919876543210",
          created_at: Math.floor(Date.now() / 1000),
        },
      },
    },
  });
}

async function deliver(body: string, eventId: string, signature = webhookSignature(body, razorpayCredentials().webhookSecret)) {
  return call(webhookRoute, {
    method: "POST",
    rawBody: body,
    headers: { "content-type": "application/json", "x-razorpay-signature": signature, "x-razorpay-event-id": eventId },
  });
}

async function senderView(publicId: string, token: string) {
  return data<SenderGiftView>(await call(getRoute, { params: { id: publicId }, token }));
}

describe("checkout", () => {
  it("creates an order for the server price and reuses it", async () => {
    const draft = await createDraft({ package: "ultimate" });
    const first = await startCheckout(draft.publicId, draft.editToken);
    expect(first.amountPaise).toBe(19900);
    expect(first.currency).toBe("INR");
    expect(first.provider).toBe("local");
    const second = await startCheckout(draft.publicId, draft.editToken);
    expect(second.orderId).toBe(first.orderId);
    expect((await senderView(draft.publicId, draft.editToken)).status).toBe("pending_payment");
  });

  it("refuses checkout when a scheduled time has slipped into the past", async () => {
    const draft = await createDraft({ package: "ultimate", unlockAt: new Date(Date.now() + 6 * 60_000).toISOString() });
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(Date.now() + 10 * 60_000);
    try {
      const { POST } = await import("@/app/api/gifts/[id]/checkout/route");
      const res = await call(POST, { method: "POST", token: draft.editToken, params: { id: draft.publicId } });
      expect(res.status).toBe(422);
      expect(res.json.error?.fields?.unlockAt).toBeDefined();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("checkout confirmation", () => {
  it("marks the gift paid only after verifying the signature and the payment", async () => {
    const draft = await createDraft();
    const session = await startCheckout(draft.publicId, draft.editToken);
    const { response } = await simulatePayment(session.orderId);
    const res = await confirm(draft.publicId, draft.editToken, response);
    expect(data<{ status: string; shareUrl: string }>(res)).toEqual({
      status: "paid",
      shareUrl: `https://wishora.test/g/${draft.publicId}`,
    });
    const view = await senderView(draft.publicId, draft.editToken);
    expect(view.status).toBe("paid");
    expect(view.paidAt).not.toBeNull();
  });

  it("never trusts a browser success callback with a forged signature", async () => {
    const draft = await createDraft();
    const session = await startCheckout(draft.publicId, draft.editToken);
    const forged = await confirm(draft.publicId, draft.editToken, {
      razorpay_order_id: session.orderId,
      razorpay_payment_id: "pay_forged123456",
      razorpay_signature: "0".repeat(64),
    });
    expect(forged.status).toBe(400);
    expect((await senderView(draft.publicId, draft.editToken)).status).toBe("pending_payment");
    expect((await call(getRoute, { params: { id: draft.publicId } })).status).toBe(404);
  });

  it("rejects a valid payment for a different order", async () => {
    const a = await createDraft();
    const b = await createDraft();
    const sessionA = await startCheckout(a.publicId, a.editToken);
    await startCheckout(b.publicId, b.editToken);
    const { response } = await simulatePayment(sessionA.orderId);
    const res = await confirm(b.publicId, b.editToken, response);
    expect(res.status).toBe(400);
    expect(res.json.error?.code).toBe("order_mismatch");
  });

  it("reports failed payments without marking the gift paid, and allows a retry", async () => {
    const draft = await createDraft();
    const session = await startCheckout(draft.publicId, draft.editToken);
    const failed = await simulatePayment(session.orderId, "failure");
    const res = await confirm(draft.publicId, draft.editToken, failed.response);
    expect(res.status).toBe(402);
    expect((await senderView(draft.publicId, draft.editToken)).status).toBe("pending_payment");

    const retry = await simulatePayment(session.orderId, "success");
    expect((await confirm(draft.publicId, draft.editToken, retry.response)).status).toBe(200);
    expect((await senderView(draft.publicId, draft.editToken)).status).toBe("paid");
  });
});

describe("Razorpay webhook", () => {
  it("rejects bad signatures, including for a tampered body", async () => {
    const draft = await createDraft();
    const session = await startCheckout(draft.publicId, draft.editToken);
    const { payment } = await simulatePayment(session.orderId);
    const body = webhookBody("payment.captured", payment);
    const signature = webhookSignature(body, razorpayCredentials().webhookSecret);
    const tampered = body.replace(`"amount":${payment.amount}`, `"amount":1`);

    expect((await deliver(body, "evt_bad_sig", "f".repeat(64))).status).toBe(400);
    expect((await deliver(tampered, "evt_tampered", signature)).status).toBe(400);
    expect((await deliver(` ${body}`, "evt_whitespace", signature)).status).toBe(400);
    // Read the store directly: the sender view would reconcile with the gateway and (correctly) settle it.
    expect((await services().store.getGiftByPublicId(draft.publicId))?.status).toBe("pending_payment");
  });

  it("marks the gift paid when the browser never confirms (closed tab)", async () => {
    const draft = await createDraft();
    const session = await startCheckout(draft.publicId, draft.editToken);
    const { payment } = await simulatePayment(session.orderId);
    const res = await deliver(webhookBody("payment.captured", payment), "evt_closed_tab");
    expect(res.status).toBe(200);
    expect(res.json.result).toBe("paid");
    expect((await call(getRoute, { params: { id: draft.publicId } })).status).toBe(200);
  });

  it("is idempotent for duplicate deliveries and overlapping events", async () => {
    const draft = await createDraft();
    const session = await startCheckout(draft.publicId, draft.editToken);
    const { payment } = await simulatePayment(session.orderId);
    const body = webhookBody("payment.captured", payment);

    const first = await deliver(body, "evt_dup_1");
    const again = await deliver(body, "evt_dup_1");
    const orderPaid = await deliver(webhookBody("order.paid", payment), "evt_dup_2");
    expect(first.json.result).toBe("paid");
    expect(again.json.result).toBe("duplicate_event");
    expect(orderPaid.json.result).toBe("already_paid");

    const gift = await services().store.getGiftByPublicId(draft.publicId);
    expect(await services().store.countAnalytics("payment_succeeded", gift!.id)).toBe(1);
  });

  it("refunds a second payment for an already-paid gift", async () => {
    const gift = await createPaidGift();
    const extra = await simulatePayment(gift.session.orderId);
    const res = await deliver(webhookBody("payment.captured", extra.payment), "evt_second_payment");
    expect(res.json.result).toBe("duplicate");
    expect((await localPayments().fetchPayment(extra.payment.id))?.status).toBe("refunded");
    expect((await localPayments().fetchPayment(gift.payment.id))?.status).toBe("captured");
  });

  it("records failures and ignores unrelated events", async () => {
    const draft = await createDraft();
    const session = await startCheckout(draft.publicId, draft.editToken);
    const { payment } = await simulatePayment(session.orderId, "failure");
    expect((await deliver(webhookBody("payment.failed", payment), "evt_failed")).json.result).toBe("recorded_failure");
    expect((await deliver(JSON.stringify({ event: "refund.created", payload: {} }), "evt_other")).json.result).toBe("ignored");
    expect((await services().store.getGiftByPublicId(draft.publicId))?.status).toBe("pending_payment");
  });

  it("ignores payments for orders it doesn't know", async () => {
    const res = await deliver(
      webhookBody("payment.captured", { id: "pay_unknown12345", orderId: "order_notours", amount: 9900, status: "captured" }),
      "evt_unknown",
    );
    expect(res.status).toBe(200);
    expect(res.json.result).toBe("not_found");
  });
});

describe("local test checkout endpoint", () => {
  it("delivers a signed webhook through the real handler when asked", async () => {
    const draft = await createDraft();
    const session = await startCheckout(draft.publicId, draft.editToken);
    const res = await call(simulateRoute, { method: "POST", body: { orderId: session.orderId, outcome: "success", deliverWebhook: true } });
    expect(data<{ status: string }>(res).status).toBe("success");
    expect((await senderView(draft.publicId, draft.editToken)).status).toBe("paid");
  });
});

describe("reconciliation", () => {
  it("recovers a paid order when the sender reopens their page before the webhook", async () => {
    const draft = await createDraft();
    const session = await startCheckout(draft.publicId, draft.editToken);
    await simulatePayment(session.orderId);
    expect((await senderView(draft.publicId, draft.editToken)).status).toBe("paid");
  });
});
