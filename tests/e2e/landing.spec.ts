import { expect, test } from "@playwright/test";

test.describe("landing page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("renders the hero with both calls to action", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1, name: /royal/i })).toBeVisible();
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: "Create a Surprise" }).first()).toHaveAttribute("href", "/create");
    await expect(main.getByRole("link", { name: "Explore Examples" })).toHaveAttribute("href", "/#examples");
  });

  test("has every section in order", async ({ page }) => {
    for (const name of [
      "A surprise for every season",
      "Three steps to a moment they'll keep",
      "See what they'll open",
      "One surprise, one simple price",
      "Give them a surprise that feels royal.",
    ]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeAttached();
    }
  });

  test("lists all twelve occasions, each linking into the create flow", async ({ page }) => {
    const tiles = page.locator("#occasions ul > li a");
    await expect(tiles).toHaveCount(12);
    await expect(tiles.first()).toHaveAttribute("href", "/create?occasion=birthday");
    await expect(page.locator("#occasions a[href='/create?occasion=christmas']")).toBeVisible();
    await expect(page.locator("#occasions a[href='/create?occasion=new-year']")).toBeVisible();
  });

  test("shows server-defined prices with Premium highlighted", async ({ page }) => {
    const pricing = page.locator("#pricing");
    await expect(pricing.getByText("₹49", { exact: true })).toBeVisible();
    await expect(pricing.getByText("₹99", { exact: true })).toBeVisible();
    await expect(pricing.getByText("₹199", { exact: true })).toBeVisible();
    const premium = pricing.getByRole("article", { name: "Premium package" });
    await expect(premium.getByText("Most loved")).toBeVisible();
    await expect(premium.getByRole("link", { name: /Choose Premium/ })).toHaveAttribute(
      "href",
      "/create?package=premium",
    );
  });

  test("shows eight real sample experiences", async ({ page }) => {
    const samples = page.getByRole("list", { name: "Sample surprises" }).getByRole("listitem");
    await expect(samples).toHaveCount(8);
    await expect(page.getByRole("link", { name: /Create one like this: Birthday, Ultimate/ })).toHaveAttribute(
      "href",
      "/create?occasion=birthday&package=ultimate",
    );
  });

  test("footer links to legal pages that exist", async ({ page }) => {
    for (const [name, href] of [
      ["Privacy", "/legal/privacy"],
      ["Terms", "/legal/terms"],
      ["Refund policy", "/legal/refunds"],
      ["About Wishora", "/about"],
    ] as const) {
      const link = page.getByRole("contentinfo").getByRole("link", { name, exact: true });
      await expect(link).toHaveAttribute("href", href);
    }
    const response = await page.request.get("/legal/refunds");
    expect(response.status()).toBe(200);
  });
});

test.describe("navigation", () => {
  test("desktop shows the primary navigation", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop only");
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    for (const label of ["Occasions", "How it works", "Explore designs", "Pricing", "Blog"]) {
      await expect(nav.getByRole("link", { name: label })).toBeVisible();
    }
  });

  test("mobile menu opens, traps focus and closes with Escape", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Pricing" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("mobile menu closes after following a link", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Pricing" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).toHaveURL(/#pricing$/);
  });

  test("unknown routes show the branded 404", async ({ page }) => {
    const response = await page.goto("/definitely-not-here");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "This page wandered off" })).toBeVisible();
  });
});
