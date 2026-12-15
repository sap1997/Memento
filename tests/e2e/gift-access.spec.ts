import { randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";
import { E2E_ENV } from "./env";
import { auth, createDraft, createPaidGift, expectNoHorizontalOverflow, payForGift, signWebhook, startCheckout } from "./support";

const PRIVATE = { senderName: "Zoravar", recipientName: "Ishaani", message: "Secret words only Ishaani should read." };

test.describe("gift access control", () => {
  test("a scheduled gift shows only a countdown, with no private content anywhere", async ({ page, request }) => {
    const unlockAt = new Date(Date.now() + 3 * 86_400_000).toISOString();
    const gift = await createPaidGift(request, { ...PRIVATE, occasion: "anniversary", package: "ultimate", unlockAt });

    const api = await request.get(`/api/gifts/${gift.publicId}`);
    expect(api.status()).toBe(200);
    const body = (await api.json()) as { data: Record<string, unknown> };
    expect(Object.keys(body.data).sort()).toEqual(["locked", "server_now", "unlock_at"]);
    expect(body.data.locked).toBe(true);

    const res = await page.goto(`/g/${gift.publicId}`);
    expect(res?.status()).toBe(200);
    const html = await res!.text();
    for (const secret of Object.values(PRIVATE)) expect(html).not.toContain(secret);
    expect(html).not.toContain("/api/dev/storage");

    await expect(page.getByRole("heading", { name: "Something special is on its way" })).toBeVisible();
    await expect(page.getByRole("timer", { name: "Time until it unlocks" })).toContainText("days");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expectNoHorizontalOverflow(page);

    const og = await request.get("/og/gift");
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toContain("image/png");
  });

  test("an unpaid gift is indistinguishable from a missing one", async ({ page, request }) => {
    const draft = await createDraft(request, PRIVATE);
    await startCheckout(request, draft);

    const api = await request.get(`/api/gifts/${draft.publicId}`);
    expect(api.status()).toBe(404);
    const missing = await request.get(`/api/gifts/${randomBytes(12).toString("base64url")}`);
    expect(await api.json()).toEqual(await missing.json());

    const res = await page.goto(`/g/${draft.publicId}`);
    expect(res?.status()).toBe(404);
    const html = await res!.text();
    for (const secret of Object.values(PRIVATE)) expect(html).not.toContain(secret);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("invalid and unknown gift IDs return 404", async ({ page, request }) => {
    for (const id of ["abc", "../../etc/passwd", "%3Cscript%3E", randomBytes(12).toString("base64url")]) {
      expect((await page.goto(`/g/${id}`))?.status()).toBe(404);
      expect((await request.get(`/api/gifts/${id}`)).status()).toBe(404);
    }
  });

  test("the browser can't mark a gift paid or set its price", async ({ request }) => {
    const draft = await createDraft(request, { ...PRIVATE, amountPaise: 100, price: 1 });
    const session = await startCheckout(request, draft);
    expect(session.amountPaise).toBe(9900);

    const forged = await request.post(`/api/gifts/${draft.publicId}/checkout/confirm`, {
      headers: auth(draft.editToken),
      data: { razorpay_order_id: session.orderId, razorpay_payment_id: "pay_forged123456", razorpay_signature: "0".repeat(64) },
    });
    expect(forged.ok()).toBe(false);
    expect((await request.get(`/api/gifts/${draft.publicId}`)).status()).toBe(404);
  });

  test("a duplicate webhook is processed once", async ({ request }) => {
    const draft = await createDraft(request, PRIVATE);
    const session = await startCheckout(request, draft);
    const sim = await request.post("/api/dev/payments/simulate", { data: { orderId: session.orderId, outcome: "success" } });
    const payment = ((await sim.json()) as { data: { response: { razorpay_payment_id: string } } }).data.response;

    const body = JSON.stringify({
      entity: "event",
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: payment.razorpay_payment_id,
            order_id: session.orderId,
            amount: 9900,
            currency: "INR",
            status: "captured",
            email: "buyer@example.com",
            contact: "+919876543210",
            created_at: Math.floor(Date.now() / 1000),
          },
        },
      },
    });
    const deliver = (eventId: string, signature = signWebhook(body)) =>
      request.post("/api/webhooks/razorpay", {
        data: body,
        headers: { "content-type": "application/json", "x-razorpay-signature": signature, "x-razorpay-event-id": eventId },
      });

    const bad = await deliver("evt_e2e_bad", "f".repeat(64));
    expect(bad.status()).toBe(400);
    expect((await request.get(`/api/gifts/${draft.publicId}`)).status()).toBe(404);

    const eventId = `evt_e2e_${randomBytes(6).toString("hex")}`;
    const first = await deliver(eventId);
    expect(first.status()).toBe(200);
    expect(((await first.json()) as { result: string }).result).toBe("paid");
    const again = await deliver(eventId);
    expect(((await again.json()) as { result: string }).result).toBe("duplicate_event");

    const opened = await request.get(`/api/gifts/${draft.publicId}`);
    expect(opened.status()).toBe(200);
    expect(((await opened.json()) as { data: { locked: boolean } }).data.locked).toBe(false);
  });

  test("paid gifts can no longer be edited", async ({ request }) => {
    const gift = await createDraft(request, PRIVATE);
    await payForGift(request, gift);
    const patch = await request.patch(`/api/gifts/${gift.publicId}`, {
      headers: auth(gift.editToken),
      data: { occasion: "birthday", package: "premium", revealStyle: "gift", senderName: "X", recipientName: "Y", message: "changed" },
    });
    expect(patch.status()).toBe(409);
  });

  test("the cleanup cron requires its secret", async ({ request }) => {
    expect((await request.get("/api/cron/cleanup")).status()).toBe(401);
    const ok = await request.get("/api/cron/cleanup", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` } });
    expect(ok.status()).toBe(200);
  });
});
