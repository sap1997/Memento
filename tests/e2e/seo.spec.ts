import { expect, test } from "@playwright/test";

test.describe("SEO foundations", () => {
  test("robots.txt allows marketing and blocks private routes", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain("Allow: /");
    expect(body).toContain("Disallow: /g/");
    expect(body).toContain("Disallow: /s/");
    expect(body).toContain("Disallow: /api/");
    expect(body).toContain("Disallow: /recover");
    expect(body).toMatch(/Sitemap:\s*https?:\/\/.+\/sitemap\.xml/);
  });

  test("sitemap lists landings and blog, never gift URLs", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    const xml = await res.text();
    expect(xml).toContain("/birthday-surprise");
    expect(xml).toContain("/blog/");
    expect(xml).toContain("/personalised-digital-gifts");
    expect(xml).not.toContain("/g/");
    expect(xml).not.toContain("/recover");
    expect(xml).not.toContain("/api/");
  });

  test("marketing pages are indexable with canonical and one H1", async ({ page }) => {
    await page.goto("/birthday-surprise");
    const robots = page.locator('meta[name="robots"]');
    if ((await robots.count()) > 0) {
      const content = ((await robots.first().getAttribute("content")) ?? "").toLowerCase();
      expect(content).not.toContain("noindex");
    }
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute("href", /\/birthday-surprise$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator('script[type="application/ld+json"]')).not.toHaveCount(0);
    await expect(page.getByRole("link", { name: /Create a birthday surprise/i }).first()).toBeVisible();
  });

  test("gift pages stay noindex", async ({ page, request }) => {
    const res = await page.goto("/g/notarealgiftid12");
    expect(res?.status()).toBe(404);
    const robotsMetas = page.locator('meta[name="robots"]');
    expect(await robotsMetas.count()).toBeGreaterThan(0);
    const contents = await robotsMetas.evaluateAll((nodes) => nodes.map((n) => (n.getAttribute("content") ?? "").toLowerCase()));
    expect(contents.some((c) => c.includes("noindex"))).toBe(true);
    const headers = (await request.get("/g/notarealgiftid12")).headers();
    expect(headers["x-robots-tag"] ?? "").toMatch(/noindex/i);
  });

  test("blog article renders toc, dates and CTA", async ({ page }) => {
    await page.goto("/blog/how-to-write-a-heartfelt-apology-message");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Table of contents" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Create a surprise|apology|sorry/i }).first()).toBeVisible();
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toMatch(/\/blog\/how-to-write-a-heartfelt-apology-message$/);
  });

  test("homepage links into SEO landings and blog", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Blog" }).first()).toBeVisible();
    await expect(page.locator("#popular-surprises")).toBeVisible();
    await expect(page.getByRole("link", { name: /Birthday surprise online/i }).first()).toBeVisible();
  });
});
