import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalOverflow, testPhoto } from "./support";

async function choose(page: Page, name: string | RegExp) {
  const radio = page.getByRole("radio", { name });
  await page.locator("label", { has: radio }).click();
  await expect(radio).toBeChecked();
}

const actionButton = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });

const MESSAGE = "Happy birthday, Riya! Another year of you is the best gift the world got.";

/** Builds and pays for a Premium birthday surprise from the homepage. Returns the share URL. */
async function buildAndPay(page: Page, { failFirst = false } = {}): Promise<string> {
  await page.goto("/");
  const birthday = page.locator("#occasions ul > li a").first();
  await expect(birthday).toHaveAttribute("href", "/create?occasion=birthday");
  await birthday.click();
  await expect(page).toHaveURL(/\/create\?occasion=birthday/);

  await expect(heading(page, "Choose your package")).toBeVisible();
  await choose(page, /^Premium/);
  await actionButton(page, "Continue").click();

  await expect(heading(page, "How should it open?")).toBeVisible();
  await expect(page.getByRole("radio", { name: /^Gift reveal/ })).toBeChecked();
  await actionButton(page, "Continue").click();

  await expect(heading(page, "Make it personal")).toBeVisible();
  await page.getByLabel("Their name").fill("Riya");
  await page.getByLabel("Your name").fill("Arjun");
  await page.getByLabel("Your message").fill(MESSAGE);
  await actionButton(page, "Continue").click();

  await expect(heading(page, "Add a photo")).toBeVisible();
  await page.locator('input[type="file"][aria-label="Add a photo"]').setInputFiles(await testPhoto());
  await expect(page.getByRole("img", { name: "Your photo 1" })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: "Remove photo 1" })).toBeVisible();
  await actionButton(page, "Continue").click();

  await expect(heading(page, "Preview your surprise")).toBeVisible();
  const preview = page.getByRole("region", { name: "Live preview" });
  await expect(preview.getByRole("heading", { name: "Riya, you have a surprise" })).toBeVisible();
  await actionButton(page, "Review & pay").click();

  await expect(heading(page, "Review & pay")).toBeVisible();
  await expect(page.getByRole("note").getByText("Test mode.")).toBeVisible();
  await expect(page.getByText("1 of 1 added")).toBeVisible();

  if (failFirst) {
    await actionButton(page, "Pay ₹99").click();
    const dialog = page.getByRole("dialog", { name: "Test checkout" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Simulate a failed payment" }).click();
    const failure = page.getByRole("alert").filter({ hasText: "Payment failed" });
    await expect(failure).toContainText("You haven't been charged");
    await expect(page).toHaveURL(/\/create/);
  }

  await actionButton(page, "Pay ₹99").click();
  const dialog = page.getByRole("dialog", { name: "Test checkout" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("₹99", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Pay ₹99 (test)" }).click();

  await expect(page).toHaveURL(/\/s\/[A-Za-z0-9_-]{16}$/, { timeout: 20_000 });
  await expect(heading(page, "Your surprise for Riya is ready")).toBeVisible();
  const url = await page.locator("#share-url").inputValue();
  expect(url).toMatch(/\/g\/[A-Za-z0-9_-]{16}$/);
  return url;
}

test.describe("full journey", () => {
  test("sender builds, pays and shares; recipient opens it in a fresh browser", async ({ page, browser }) => {
    const shareUrl = await buildAndPay(page);
    const giftPath = new URL(shareUrl).pathname;

    await expect(page.getByRole("button", { name: "Copy link" })).toBeVisible();
    const whatsapp = page.getByRole("link", { name: /WhatsApp/ });
    await expect(whatsapp).toHaveAttribute("href", new RegExp(`^https://wa\\.me/\\?text=.*${encodeURIComponent(giftPath).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    await expect(page.locator('[data-stat="Views"]')).toHaveText("0");
    await expectNoHorizontalOverflow(page);

    // The recipient: a fresh browser context with no sender data.
    const recipient = await browser.newContext();
    const r = await recipient.newPage();
    const res = await r.goto(giftPath);
    expect(res?.status()).toBe(200);
    expect(res?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(r).toHaveTitle("Someone sent you a surprise · Wishora");
    await expect(r.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const ogTitle = await r.locator('meta[property="og:title"]').getAttribute("content");
    expect(ogTitle).not.toContain("Riya");

    await expect(r.getByRole("heading", { name: "Riya, you have a surprise" })).toBeVisible();
    await expect(r.getByText("from Arjun")).toBeVisible();
    await expectNoHorizontalOverflow(r);
    await r.getByRole("button", { name: "Open your gift" }).click();

    await expect(r.getByRole("heading", { name: "Make a wish, Riya" })).toBeVisible();
    for (let i = 1; i <= 4; i++) await r.getByRole("button", { name: `Blow out candle ${i} of 4` }).click();
    await expect(r.getByText("Wish made!")).toBeVisible();

    await expect(r.getByRole("heading", { name: "Happy Birthday, Riya" })).toBeVisible();
    await expect(r.getByText(MESSAGE)).toBeVisible();
    await expect(r.getByText("— Arjun")).toBeVisible();
    const photo = r.getByRole("img", { name: "A photo from Arjun" });
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
    const src = await photo.getAttribute("src");
    expect(src).toContain("sig=");
    expect(src).not.toContain("tmp/");
    await expect(r.getByText("For Riya")).toBeVisible();
    await expectNoHorizontalOverflow(r);

    // Analytics: the recipient's visit counts once; the sender's page shows it.
    await r.reload();
    await expect(r.getByRole("heading", { name: "Riya, you have a surprise" })).toBeVisible();
    await expect
      .poll(
        async () => {
          await page.reload();
          return page.locator('[data-stat="Views"]').textContent();
        },
        { timeout: 15_000 },
      )
      .toBe("1");
    await expect(page.locator('[data-stat="Opened"]')).not.toHaveText("Not yet");

    // The sender previewing their own link doesn't add a view.
    const ownerView = page.waitForResponse((res) => res.url().endsWith(`/api${giftPath.replace("/g/", "/gifts/")}/events`));
    await page.goto(giftPath);
    await expect(page.getByRole("heading", { name: "Riya, you have a surprise" })).toBeVisible();
    const ownerResponse = await ownerView;
    expect(ownerResponse.status()).toBe(200);
    expect(ownerResponse.request().postDataJSON()).toEqual({ type: "view", owner: true });
    await page.goBack();
    await page.reload();
    await expect(page.locator('[data-stat="Views"]')).toHaveText("1");

    await recipient.close();
  });

  test("a failed payment can be retried and nothing is shared until it succeeds", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-390" && testInfo.project.name !== "desktop-1440", "covered on two viewports");
    const shareUrl = await buildAndPay(page, { failFirst: true });
    expect(shareUrl).toContain("/g/");
  });
});
