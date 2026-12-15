import { afterEach, describe, expect, it, vi } from "vitest";
import { DELETE as deleteRoute, GET as getRoute, PATCH as patchRoute } from "@/app/api/gifts/[id]/route";
import { GET as statusRoute } from "@/app/api/gifts/[id]/status/route";
import { POST as createRoute } from "@/app/api/gifts/route";
import type { SenderGiftView } from "@/lib/gift-types";
import { validGift } from "../support/fixtures";
import { call, data, setupLocalDrivers } from "./helpers";
import { createDraft, createPaidGift } from "./flow";

setupLocalDrivers();

afterEach(() => {
  vi.useRealTimers();
});

describe("POST /api/gifts", () => {
  it("creates a draft with a random public ID and a one-time edit token", async () => {
    const res = await call(createRoute, { method: "POST", body: validGift });
    expect(res.status).toBe(201);
    const body = data<{ publicId: string; editToken: string; gift: SenderGiftView }>(res);
    expect(body.publicId).toMatch(/^[A-Za-z0-9_-]{16}$/);
    expect(body.editToken.length).toBeGreaterThanOrEqual(40);
    expect(body.gift.status).toBe("draft");
    expect(body.gift.shareUrl).toBeNull();
    expect(res.headers.get("cache-control")).toContain("no-store");
  });

  it("takes the price from the server catalogue, ignoring anything the browser sends", async () => {
    const res = await call(createRoute, {
      method: "POST",
      body: { ...validGift, package: "ultimate", amountPaise: 1, pricePaise: 1, amount_paise: 1 },
    });
    expect(data<{ gift: SenderGiftView }>(res).gift.amountPaise).toBe(19900);
  });

  it("returns field errors for invalid input", async () => {
    const res = await call(createRoute, {
      method: "POST",
      body: { ...validGift, recipientName: "  ", message: "x".repeat(401), unlockAt: new Date(Date.now() + 864e5).toISOString() },
    });
    expect(res.status).toBe(422);
    expect(res.json.error?.code).toBe("invalid_input");
    expect(Object.keys(res.json.error?.fields ?? {})).toEqual(expect.arrayContaining(["recipientName", "message"]));
  });

  it("enforces package and occasion restrictions", async () => {
    const unlock = new Date(Date.now() + 864e5).toISOString();
    const premiumUnlock = await call(createRoute, { method: "POST", body: { ...validGift, unlockAt: unlock } });
    expect(premiumUnlock.json.error?.fields?.unlockAt).toMatch(/Ultimate/);

    const giftQuestion = await call(createRoute, { method: "POST", body: { ...validGift, finalQuestion: "Will you?" } });
    expect(giftQuestion.json.error?.fields?.finalQuestion).toMatch(/love letter/);

    const birthdaySince = await call(createRoute, { method: "POST", body: { ...validGift, sinceDate: "2020-01-01" } });
    expect(birthdaySince.json.error?.fields?.sinceDate).toBeDefined();

    const miniSince = await call(createRoute, {
      method: "POST",
      body: { ...validGift, occasion: "anniversary", package: "mini", sinceDate: "2020-01-01" },
    });
    expect(miniSince.status).toBe(422);
  });

  it("rejects malformed JSON and oversized bodies", async () => {
    const bad = await call(createRoute, { method: "POST", rawBody: "{nope", headers: { "content-type": "application/json" } });
    expect(bad.status).toBe(400);
    const huge = await call(createRoute, { method: "POST", rawBody: JSON.stringify({ message: "x".repeat(20_000) }) });
    expect(huge.status).toBe(413);
  });
});

describe("GET /api/gifts/[id]", () => {
  it("returns no content for unpaid gifts", async () => {
    const draft = await createDraft();
    const res = await call(getRoute, { params: { id: draft.publicId } });
    expect(res.status).toBe(404);
    expect(res.text).not.toContain("Riya");
    expect(res.text).not.toContain("Arjun");
  });

  it("makes wrong tokens, unknown IDs and malformed IDs indistinguishable", async () => {
    const draft = await createDraft();
    const wrongToken = await call(getRoute, { params: { id: draft.publicId }, token: "x".repeat(43) });
    const unknown = await call(getRoute, { params: { id: "AAAAAAAAAAAAAAAA" } });
    const malformed = await call(getRoute, { params: { id: "../../etc/passwd" } });
    for (const res of [wrongToken, unknown, malformed]) {
      expect(res.status).toBe(404);
      expect(res.json.error?.code).toBe("not_found");
    }
    expect(wrongToken.text).toBe(unknown.text);
    expect(unknown.text).toBe(malformed.text);
  });

  it("returns the sender view with the edit token", async () => {
    const draft = await createDraft();
    const view = data<SenderGiftView>(await call(getRoute, { params: { id: draft.publicId }, token: draft.editToken }));
    expect(view.recipientName).toBe("Riya");
    expect(view.status).toBe("draft");
  });

  it("returns the full gift once paid", async () => {
    const gift = await createPaidGift();
    const res = await call(getRoute, { params: { id: gift.publicId } });
    expect(res.status).toBe(200);
    const body = data<{ locked: boolean; gift: { recipientName: string; message: string } }>(res);
    expect(body.locked).toBe(false);
    expect(body.gift.recipientName).toBe("Riya");
    expect(res.headers.get("x-robots-tag")).toContain("noindex");
  });

  it("returns only the unlock time for a locked gift", async () => {
    const unlockAt = new Date(Date.now() + 2 * 3_600_000).toISOString();
    const gift = await createPaidGift({
      occasion: "anniversary",
      package: "ultimate",
      revealStyle: "letter",
      finalQuestion: "Forever?",
      sinceDate: "2019-02-14",
      unlockAt,
    });
    const res = await call(getRoute, { params: { id: gift.publicId } });
    expect(res.status).toBe(200);
    const body = data<Record<string, unknown>>(res);
    expect(Object.keys(body).sort()).toEqual(["locked", "server_now", "unlock_at"]);
    expect(body.locked).toBe(true);
    expect(body.unlock_at).toBe(unlockAt);
    for (const secret of ["Riya", "Arjun", "Happy birthday", "Forever?", "2019-02-14", "anniversary", "photo"]) {
      expect(res.text).not.toContain(secret);
    }

    const status = await call(statusRoute, { params: { id: gift.publicId } });
    expect(data<{ state: string }>(status).state).toBe("locked");
    expect(status.text).not.toContain("Riya");

    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(Date.parse(unlockAt) + 1000);
    const unlocked = data<{ locked: boolean; gift: { recipientName: string } }>(await call(getRoute, { params: { id: gift.publicId } }));
    expect(unlocked.locked).toBe(false);
    expect(unlocked.gift.recipientName).toBe("Riya");
  });
});

describe("PATCH and DELETE /api/gifts/[id]", () => {
  it("updates a draft and re-prices server-side", async () => {
    const draft = await createDraft();
    const updated = data<SenderGiftView>(
      await call(patchRoute, {
        method: "PATCH",
        token: draft.editToken,
        params: { id: draft.publicId },
        body: { ...validGift, package: "ultimate", message: "Updated words" },
      }),
    );
    expect(updated.message).toBe("Updated words");
    expect(updated.amountPaise).toBe(19900);
  });

  it("refuses edits after payment", async () => {
    const gift = await createPaidGift();
    const res = await call(patchRoute, {
      method: "PATCH",
      token: gift.editToken,
      params: { id: gift.publicId },
      body: { ...validGift, message: "Sneaky edit" },
    });
    expect(res.status).toBe(409);
    expect(res.json.error?.code).toBe("not_editable");
  });

  it("requires the edit token", async () => {
    const draft = await createDraft();
    const res = await call(patchRoute, { method: "PATCH", params: { id: draft.publicId }, body: validGift });
    expect(res.status).toBe(404);
  });

  it("lets the sender delete a gift", async () => {
    const gift = await createPaidGift();
    expect((await call(deleteRoute, { method: "DELETE", token: gift.editToken, params: { id: gift.publicId } })).status).toBe(200);
    expect((await call(getRoute, { params: { id: gift.publicId } })).status).toBe(404);
  });
});
