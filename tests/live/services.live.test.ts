/**
 * Live checks against real test-mode services. Skipped unless WISHORA_LIVE_TESTS=1
 * and the Supabase, R2 and Razorpay variables from .env.example are set, e.g.
 *   WISHORA_LIVE_TESTS=1 npm run test:live
 * Each test cleans up the records it creates.
 */
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { newPublicId, sha256 } from "@/lib/server/crypto";
import { readEnv } from "@/lib/server/env";
import { RazorpayProvider } from "@/lib/server/payments/razorpay";
import { R2Storage } from "@/lib/server/storage/r2";
import { keys } from "@/lib/server/storage/types";
import { SupabaseStore } from "@/lib/server/store/supabase";
import { pngImage } from "../support/fixtures";

const live = process.env.WISHORA_LIVE_TESTS === "1";
const env = readEnv();
const hasSupabase = Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
const hasR2 = Boolean(env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET_NAME);
const hasRazorpay = Boolean(env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") && env.RAZORPAY_KEY_SECRET);

describe.skipIf(!live || !hasSupabase)("live Supabase", () => {
  const store = () => new SupabaseStore(env.NEXT_PUBLIC_SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!);

  it("creates, pays and deletes a gift through the RPC functions", async () => {
    const s = store();
    const gift = await s.createGift({
      publicId: newPublicId(),
      editTokenHash: sha256("live-test"),
      expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
      occasion: "birthday",
      package: "premium",
      revealStyle: "gift",
      senderName: "Live",
      recipientName: "Test",
      message: "Live test — safe to delete",
      finalQuestion: null,
      sinceDate: null,
      unlockAt: null,
      musicTrackId: null,
      amountPaise: 9900,
    });
    try {
      const orderId = `order_live_${randomUUID().slice(0, 8)}`;
      expect(await s.setOrder(gift.id, orderId, 9900)).not.toBeNull();
      const paymentId = `pay_live_${randomUUID().slice(0, 8)}`;
      expect(await s.markPaid({ orderId, paymentId, amountPaise: 9900, retentionDays: 1 })).toBe("paid");
      expect(await s.markPaid({ orderId, paymentId, amountPaise: 9900, retentionDays: 1 })).toBe("already_paid");
      expect(await s.recordView(gift.id, "f".repeat(64), "2026-11-30")).toBe(true);
      expect(await s.recordView(gift.id, "f".repeat(64), "2026-11-30")).toBe(false);
    } finally {
      await s.deleteGift(gift.id);
    }
    expect(await s.getGiftByPublicId(gift.publicId)).toBeNull();
  });

  it("refuses the anon key", async () => {
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!anon) return;
    const res = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/gifts?select=*`, {
      headers: { apikey: anon, Authorization: `Bearer ${anon}` },
    });
    expect(res.ok).toBe(false);
  });
});

describe.skipIf(!live || !hasR2)("live R2", () => {
  it("uploads through a presigned PUT, reads through a signed GET and deletes", async () => {
    const storage = new R2Storage({
      accountId: env.R2_ACCOUNT_ID!,
      accessKeyId: env.R2_ACCESS_KEY_ID!,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
      bucket: env.R2_BUCKET_NAME!,
    });
    const key = keys.upload(randomUUID(), randomUUID());
    const body = await pngImage(20, 20);
    try {
      const { url, headers } = await storage.presignPut(key, "image/png", body.length, 120);
      const put = await fetch(url, { method: "PUT", headers, body: new Uint8Array(body) });
      expect(put.status).toBe(200);

      const wrongType = await fetch(url, { method: "PUT", headers: { ...headers, "content-type": "image/jpeg" }, body: new Uint8Array(body) });
      expect(wrongType.ok).toBe(false);

      expect((await storage.get(key, 1_000_000))?.equals(body)).toBe(true);
      const read = await fetch(await storage.signedGetUrl(key, 60));
      expect(read.status).toBe(200);
      const unsigned = await fetch(`https://${env.R2_BUCKET_NAME}.${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${key}`);
      expect(unsigned.ok).toBe(false);
    } finally {
      await storage.delete([key]);
    }
    expect(await storage.get(key, 1_000_000)).toBeNull();
  });
});

describe.skipIf(!live || !hasRazorpay)("live Razorpay (test mode only)", () => {
  it("creates an order with the server-side amount", async () => {
    const provider = new RazorpayProvider(env.RAZORPAY_KEY_ID!, env.RAZORPAY_KEY_SECRET!);
    const order = await provider.createOrder({ amountPaise: 9900, receipt: `live_${Date.now()}`, notes: { test: "live" } });
    expect(order).toMatchObject({ amount: 9900, currency: "INR", status: "created" });
    expect(await provider.fetchOrderPayments(order.id)).toEqual([]);
    expect(await provider.fetchPayment("pay_doesnotexist000")).toBeNull();
  });
});
