import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/create",
  "/create?occasion=birthday",
  "/create?occasion=proposal&package=ultimate",
  "/about",
  "/legal/privacy",
  "/legal/terms",
  "/legal/refunds",
  "/recover",
  "/examples/riya-birthday",
  "/examples/zoya-proposal",
  "/g/notarealgiftid1",
  "/blog",
  "/birthday-surprise",
  "/love-letter",
  "/personalised-digital-gifts",
  "/blog/unique-birthday-surprise-ideas-for-girlfriend",
];

for (const path of PAGES) {
  test(`no horizontal overflow on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth, `document is ${scrollWidth - clientWidth}px wider than the viewport`).toBeLessThanOrEqual(
      clientWidth,
    );
  });
}

test("reduced motion keeps all content visible", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "A surprise for every feeling" })).toBeVisible();
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  await context.close();
});
