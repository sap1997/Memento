import { expect, test } from "@playwright/test";
import { createPaidGift, expectNoHorizontalOverflow } from "./support";

test.describe("recipient experience", () => {
  test("love letter with a final question works with the keyboard alone", async ({ page, request, isMobile }) => {
    test.skip(isMobile, "keyboard journey checked on desktop");
    const gift = await createPaidGift(request, {
      occasion: "proposal",
      package: "premium",
      revealStyle: "letter",
      senderName: "Kabir",
      recipientName: "Anaya",
      message: "Every road led me to you.",
      finalQuestion: "Will you marry me?",
    });

    await page.goto(`/g/${gift.publicId}`);
    const open = page.getByRole("button", { name: "Open the letter" });
    await open.focus();
    await page.keyboard.press("Enter");

    // The letter types itself; the full text is available to assistive tech immediately.
    await expect(page.getByRole("heading", { name: "Anaya, my forever" })).toBeFocused({ timeout: 10_000 });
    await expect(page.getByText("Every road led me to you.").first()).toBeAttached();

    await expect(page.getByText("Will you marry me?")).toBeVisible({ timeout: 15_000 });
    const no = page.getByRole("button", { name: /^No/ });
    await no.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Are you sure?" })).toBeVisible();
    await page.getByRole("button", { name: /^Yes/ }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Yay!")).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("reduced motion still reveals everything", async ({ browser, request }) => {
    const gift = await createPaidGift(request, {
      occasion: "thank-you",
      package: "mini",
      revealStyle: "gift",
      senderName: "Dev",
      recipientName: "Nisha",
      message: "Thank you for everything.",
    });
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`/g/${gift.publicId}`);
    await page.getByRole("button", { name: "Open your gift" }).click();
    await expect(page.getByRole("heading", { name: "Thank you, Nisha" })).toBeVisible();
    await expect(page.getByText("Thank you for everything.")).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await context.close();
  });

  test("user text is rendered as text, never HTML", async ({ page, request }) => {
    const gift = await createPaidGift(request, {
      senderName: "<b>Bold</b>",
      recipientName: "Tara",
      message: '<img src=x onerror="window.__xss=1"><script>window.__xss=1</script>',
    });
    await page.goto(`/g/${gift.publicId}`);
    await page.getByRole("button", { name: "Open your gift" }).click();
    await page.getByRole("button", { name: "Blow them all out" }).click();
    await expect(page.getByText('<img src=x onerror="window.__xss=1">', { exact: false })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
    await expect(page.locator("img[src='x']")).toHaveCount(0);
  });
});
