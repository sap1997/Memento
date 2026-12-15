import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LocalStore } from "@/lib/server/store/local";
import type { GiftContent, NewGift } from "@/lib/server/store/types";

let dir: string;
let store: LocalStore;

function contentOf(gift: NewGift): GiftContent {
  const { publicId: _publicId, editTokenHash: _hash, expiresAt: _expiresAt, clearCustomMusic: _clear, ...content } = gift;
  void [_publicId, _hash, _expiresAt, _clear];
  return content;
}

const newGift = (overrides: Partial<NewGift> = {}): NewGift => ({
  publicId: `pub${Math.random().toString(36).slice(2, 15)}`.padEnd(16, "x").slice(0, 16),
  editTokenHash: "h".repeat(64),
  expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
  occasion: "birthday",
  package: "premium",
  revealStyle: "gift",
  senderName: "Arjun",
  recipientName: "Riya",
  message: "Happy birthday",
  finalQuestion: null,
  sinceDate: null,
  unlockAt: null,
  musicTrackId: null,
  amountPaise: 9900,
  ...overrides,
});

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "wishora-store-"));
  store = new LocalStore(dir);
});

afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("payment state transitions", () => {
  it("draft → pending_payment → paid, exactly once", async () => {
    const gift = await store.createGift(newGift());
    expect(gift.status).toBe("draft");

    expect(await store.setOrder(gift.id, "order_1", 100)).toBeNull();
    const pending = await store.setOrder(gift.id, "order_1", 9900);
    expect(pending?.status).toBe("pending_payment");

    const mark = (paymentId: string, amountPaise = 9900) =>
      store.markPaid({ orderId: "order_1", paymentId, amountPaise, retentionDays: 365 });
    expect(await mark("pay_1", 4900)).toBe("amount_mismatch");
    expect(await mark("pay_1")).toBe("paid");
    expect(await mark("pay_1")).toBe("already_paid");
    expect(await mark("pay_2")).toBe("duplicate");
    expect(await store.markPaid({ orderId: "order_x", paymentId: "pay_3", amountPaise: 9900, retentionDays: 365 })).toBe("not_found");

    const paid = await store.getGiftByPublicId(gift.publicId);
    expect(paid).toMatchObject({ status: "paid", paymentId: "pay_1" });
    expect(Date.parse(paid!.expiresAt)).toBeGreaterThan(Date.now() + 364 * 86_400_000);
  });

  it("locks content once paid", async () => {
    const gift = await store.createGift(newGift());
    await store.setOrder(gift.id, "order_2", 9900);
    await store.markPaid({ orderId: "order_2", paymentId: "pay_9", amountPaise: 9900, retentionDays: 365 });
    expect(await store.updateDraft(gift.id, contentOf(newGift({ message: "changed" })))).toBeNull();
    expect(await store.setOrder(gift.id, "order_3", 9900)).toBeNull();
    expect((await store.getGiftByPublicId(gift.publicId))?.message).toBe("Happy birthday");
  });

  it("drops a stale order when the price changes", async () => {
    const gift = await store.createGift(newGift());
    await store.setOrder(gift.id, "order_4", 9900);
    const updated = await store.updateDraft(gift.id, contentOf(newGift({ package: "ultimate", amountPaise: 19900 })));
    expect(updated).toMatchObject({ status: "draft", razorpayOrderId: null, amountPaise: 19900 });
    expect(await store.markPaid({ orderId: "order_4", paymentId: "pay_old", amountPaise: 9900, retentionDays: 365 })).toBe("not_found");
  });
});

describe("webhook events", () => {
  it("claims each event once", async () => {
    expect(await store.hasWebhookEvent("evt_1")).toBe(false);
    expect(await store.claimWebhookEvent("evt_1", "payment.captured")).toBe(true);
    expect(await store.claimWebhookEvent("evt_1", "payment.captured")).toBe(false);
    expect(await store.hasWebhookEvent("evt_1")).toBe(true);
  });
});
