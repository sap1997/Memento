import { expect, test, type Page } from "@playwright/test";

/** Selects a picker option by clicking its visible tile, as a person would. */
async function choose(page: Page, name: string | RegExp) {
  const radio = page.getByRole("radio", { name });
  await page.locator("label", { has: radio }).click();
  await expect(radio).toBeChecked();
}

const actionButton = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

test.describe("create flow", () => {
  test("choose occasion → package → review", async ({ page }) => {
    await page.goto("/create");
    await expect(page.getByRole("heading", { level: 1, name: "What are we celebrating?" })).toBeVisible();

    await expect(actionButton(page, "Continue")).toBeDisabled();

    await choose(page, "Anniversary");
    await expect(page).toHaveURL(/occasion=anniversary/);
    await actionButton(page, "Continue").click();

    await expect(page.getByRole("heading", { level: 1, name: "Choose your package" })).toBeVisible();
    await expect(actionButton(page, "Review")).toBeDisabled();
    await choose(page, /^Premium/);
    await expect(page).toHaveURL(/occasion=anniversary&package=premium/);
    await expect(page.getByText("₹99 one-time")).toBeVisible();
    await actionButton(page, "Review").click();

    await expect(page.getByRole("heading", { level: 1, name: "Your surprise so far" })).toBeVisible();
    await expect(page.getByText("Love letter", { exact: true })).toBeVisible();
    await expect(page.getByText("Together-for-N-days counter")).toBeVisible();
    await expect(page.getByText("Add a photo for the Polaroid")).toBeVisible();
  });

  test("restores the selection from the URL and allows changing it", async ({ page }) => {
    await page.goto("/create?occasion=proposal&package=ultimate");
    await expect(page.getByRole("heading", { level: 1, name: "Choose your package" })).toBeVisible();
    await expect(page.getByRole("radio", { name: /^Ultimate/ })).toBeChecked();

    await actionButton(page, "Review").click();
    await expect(page.getByText("Choose when it unlocks")).toBeVisible();

    await page.getByRole("button", { name: "Change occasion" }).click();
    await expect(page.getByRole("radio", { name: "Proposal" })).toBeChecked();
  });

  test("stepper lets the sender jump back to completed steps", async ({ page }) => {
    await page.goto("/create?occasion=birthday&package=mini");
    await actionButton(page, "Review").click();
    await page.getByRole("navigation", { name: "Progress" }).getByRole("button", { name: /Occasion/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "What are we celebrating?" })).toBeVisible();
  });

  test("ignores invalid query values", async ({ page }) => {
    await page.goto("/create?occasion=%3Cscript%3E&package=free");
    await expect(page.getByRole("heading", { level: 1, name: "What are we celebrating?" })).toBeVisible();
    await expect(actionButton(page, "Continue")).toBeDisabled();
  });

  test("pickers are operable with the keyboard alone", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard navigation checked on desktop");
    await page.goto("/create");
    const first = page.getByRole("radio", { name: "Birthday" });
    await first.focus();
    await page.keyboard.press("Space");
    await expect(first).toBeChecked();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Anniversary" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Anniversary" })).toBeFocused();
  });

  test("moves focus to the new step heading", async ({ page }) => {
    await page.goto("/create?occasion=sorry");
    await choose(page, /^Mini/);
    await actionButton(page, "Review").click();
    await expect(page.getByRole("heading", { level: 1, name: "Your surprise so far" })).toBeFocused();
  });
});
