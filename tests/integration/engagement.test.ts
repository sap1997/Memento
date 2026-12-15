import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as cronRoute } from "@/app/api/cron/cleanup/route";
import { POST as clientEventsRoute } from "@/app/api/events/route";
import { POST as eventsRoute } from "@/app/api/gifts/[id]/events/route";
import { GET as getRoute } from "@/app/api/gifts/[id]/route";
import { POST as recoverRoute } from "@/app/api/recover/route";
import type { SenderGiftView } from "@/lib/gift-types";
import { runCleanup } from "@/lib/server/cleanup";
import { services } from "@/lib/server/services";
import { jpegWithExif } from "../support/fixtures";
import { call, data, setupLocalDrivers } from "./helpers";
import { createDraft, createPaidGift } from "./flow";

setupLocalDrivers();

afterEach(() => vi.useRealTimers());

const event = (id: string, body: unknown, ip = "198.51.100.1", ua = "Recipient Phone") =>
  call(eventsRoute, { method: "POST", params: { id }, body, ip, headers: { "user-agent": ua } });

describe("recipient analytics", () => {
  it("counts each visitor once per day, ignoring refreshes, polling and the sender", async () => {
    const gift = await createPaidGift();
    expect(data<{ recorded: boolean }>(await event(gift.publicId, { type: "view" })).recorded).toBe(true);
    expect(data<{ recorded: boolean }>(await event(gift.publicId, { type: "view" })).recorded).toBe(false);
    expect(data<{ recorded: boolean }>(await event(gift.publicId, { type: "view" })).recorded).toBe(false);
    expect(data<{ recorded: boolean }>(await event(gift.publicId, { type: "view", owner: true }, "192.0.2.50", "Sender")).recorded).toBe(false);
    expect(data<{ recorded: boolean }>(await event(gift.publicId, { type: "view" }, "198.51.100.2", "Other Phone")).recorded).toBe(true);

    const view = data<SenderGiftView>(await call(getRoute, { params: { id: gift.publicId }, token: gift.editToken }));
    expect(view.viewCount).toBe(2);
  });

  it("records the first open and the final answer", async () => {
    const gift = await createPaidGift({ occasion: "proposal", package: "premium", revealStyle: "letter", finalQuestion: "Will you marry me?" });
    expect(data<{ recorded: boolean }>(await event(gift.publicId, { type: "open" })).recorded).toBe(true);
    expect(data<{ recorded: boolean }>(await event(gift.publicId, { type: "open" })).recorded).toBe(false);
    await event(gift.publicId, { type: "answer", answer: "yes" });
    const view = data<SenderGiftView>(await call(getRoute, { params: { id: gift.publicId }, token: gift.editToken }));
    expect(view.openedAt).not.toBeNull();
    expect(view.answer).toBe("yes");
  });

  it("does not record anything for unpaid gifts", async () => {
    const draft = await createDraft();
    expect((await event(draft.publicId, { type: "view" })).status).toBe(404);
  });

  it("accepts only allow-listed client events", async () => {
    expect((await call(clientEventsRoute, { method: "POST", body: { name: "package_selected", package: "premium" } })).status).toBe(202);
    expect((await call(clientEventsRoute, { method: "POST", body: { name: "share_clicked", channel: "whatsapp" } })).status).toBe(202);
    expect((await call(clientEventsRoute, { method: "POST", body: { name: "package_selected", package: "free" } })).status).toBe(422);
    expect((await call(clientEventsRoute, { method: "POST", body: { name: "email_captured", email: "a@b.c" } })).status).toBe(422);
  });
});

describe("retention and cleanup", () => {
  it("deletes abandoned drafts with their photos and scrubs expired gifts", async () => {
    const draft = await createDraft();
    const { POST: presign } = await import("@/app/api/gifts/[id]/photos/presign/route");
    const bytes = await jpegWithExif(300, 300);
    await call(presign, { method: "POST", token: draft.editToken, params: { id: draft.publicId }, body: { contentType: "image/jpeg", size: bytes.byteLength } });
    const paid = await createPaidGift();

    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(Date.now() + 49 * 3_600_000);
    const first = await runCleanup();
    expect(first.draftsDeleted).toBeGreaterThanOrEqual(1);
    expect(await services().store.getGiftByPublicId(draft.publicId)).toBeNull();
    expect((await call(getRoute, { params: { id: paid.publicId } })).status).toBe(200);

    vi.setSystemTime(Date.now() + 366 * 86_400_000);
    const second = await runCleanup();
    expect(second.giftsExpired).toBeGreaterThanOrEqual(1);
    const expired = await call(getRoute, { params: { id: paid.publicId } });
    expect(expired.status).toBe(410);
    const record = await services().store.getGiftByPublicId(paid.publicId);
    expect(record?.status).toBe("expired");
    expect(record?.message).toBe("");
    expect(record?.recipientName).toBe("");
  });

  it("protects the cron endpoint with CRON_SECRET", async () => {
    delete process.env.CRON_SECRET;
    expect((await call(cronRoute, { headers: { authorization: "Bearer anything" } })).status).toBe(401);
    process.env.CRON_SECRET = "cron-secret-for-tests";
    expect((await call(cronRoute, { headers: { authorization: "Bearer wrong" } })).status).toBe(401);
    expect((await call(cronRoute, { headers: { authorization: "Bearer cron-secret-for-tests" } })).status).toBe(200);
  });
});

describe("link recovery", () => {
  it("returns the link only when payment ID and contact match", async () => {
    const gift = await createPaidGift();
    const ok = await call(recoverRoute, { method: "POST", body: { paymentId: gift.payment.id, contact: "buyer@example.com" } });
    expect(data<{ shareUrl: string }>(ok).shareUrl).toBe(`https://wishora.test/g/${gift.publicId}`);

    const phone = await call(recoverRoute, { method: "POST", body: { paymentId: gift.payment.id, contact: "098765 43210" } });
    expect(phone.status).toBe(200);

    const wrong = await call(recoverRoute, { method: "POST", body: { paymentId: gift.payment.id, contact: "someone@else.com" } });
    const unknown = await call(recoverRoute, { method: "POST", body: { paymentId: "pay_doesnotexist1", contact: "buyer@example.com" } });
    expect(wrong.status).toBe(404);
    expect(wrong.text).toBe(unknown.text);
  });
});
