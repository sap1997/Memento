import { expect, test, type Page } from "@playwright/test";

/** Selects a picker option by clicking its visible tile, as a person would. */
async function choose(page: Page, name: string | RegExp) {
  const radio = page.getByRole("radio", { name });
  await page.locator("label", { has: radio }).click();
  await expect(radio).toBeChecked();
}

const actionButton = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });

async function fillDetails(page: Page) {
  await page.getByLabel("Their name").fill("Riya");
  await page.getByLabel("Your name").fill("Arjun");
  await page.getByLabel("Your message").fill("Five years, and you still make ordinary days feel like a celebration.");
}

test.describe("create flow", () => {
  test("choose occasion → package → style → details → photos → music → preview → review", async ({ page }) => {
    await page.goto("/create");
    await expect(heading(page, "What are we celebrating?")).toBeVisible();

    await expect(actionButton(page, "Continue")).toBeDisabled();

    await choose(page, "Anniversary");
    await expect(page).toHaveURL(/occasion=anniversary/);
    await actionButton(page, "Continue").click();

    await expect(heading(page, "Choose your package")).toBeVisible();
    await expect(actionButton(page, "Continue")).toBeDisabled();
    await choose(page, /^Premium/);
    await expect(page).toHaveURL(/occasion=anniversary&package=premium/);
    await expect(page.getByText("₹99 one-time")).toBeVisible();
    await actionButton(page, "Continue").click();

    await expect(heading(page, "How should it open?")).toBeVisible();
    await expect(page.getByRole("radio", { name: /^Love letter/ })).toBeChecked();
    await actionButton(page, "Continue").click();

    await expect(heading(page, "Make it personal")).toBeVisible();
    await fillDetails(page);
    await page.getByLabel("Together since (optional)").fill("2021-02-14");
    await actionButton(page, "Continue").click();

    await expect(heading(page, "Add a photo")).toBeVisible();
    await expect(page.getByText("It becomes a Polaroid in the reveal.", { exact: false })).toBeVisible();
    await actionButton(page, "Continue").click();

    await expect(heading(page, "Set the mood")).toBeVisible();
    await expect(page.getByText("Soft Piano")).toBeVisible();
    await actionButton(page, "Continue").click();

    await expect(heading(page, "Preview your surprise")).toBeVisible();
    await expect(page.getByRole("region", { name: "Live preview" })).toBeVisible();
    await actionButton(page, "Review & pay").click();

    await expect(heading(page, "Review & pay")).toBeVisible();
    await expect(page.getByText("Love letter", { exact: true })).toBeVisible();
    await expect(page.getByText("Together-for-N-days counter")).toBeVisible();
    await expect(page.getByText("Ambient music for the reveal")).toBeVisible();
    await expect(page.getByText("No photos added")).toBeVisible();
    await expect(actionButton(page, "Pay ₹99")).toBeEnabled();
  });

  test("restores the selection from the URL and allows changing it", async ({ page }) => {
    await page.goto("/create?occasion=proposal&package=ultimate");
    await expect(heading(page, "Choose your package")).toBeVisible();
    await expect(page.getByRole("radio", { name: /^Ultimate/ })).toBeChecked();

    await actionButton(page, "Continue").click();
    await actionButton(page, "Continue").click();
    await fillDetails(page);
    await actionButton(page, "Continue").click();
    await expect(heading(page, "Add your photos")).toBeVisible();
    await actionButton(page, "Continue").click();
    await expect(heading(page, "Set the mood")).toBeVisible();
    await expect(page.getByText("Or upload your song")).toBeVisible();
    await actionButton(page, "Continue").click();
    await expect(heading(page, "When should it open?")).toBeVisible();
    await actionButton(page, "Continue").click();
    await actionButton(page, "Review & pay").click();
    await expect(page.getByText("As soon as they open the link")).toBeVisible();

    await page.getByRole("button", { name: "Change occasion" }).click();
    await expect(page.getByRole("radio", { name: "Proposal" })).toBeChecked();
  });

  test("keeps work in progress across a reload", async ({ page }) => {
    await page.goto("/create?occasion=birthday&package=mini");
    await actionButton(page, "Continue").click();
    await actionButton(page, "Continue").click();
    await page.getByLabel("Their name").fill("Meera");
    await page.reload();
    await expect(heading(page, "Make it personal")).toBeVisible();
    await expect(page.getByLabel("Their name")).toHaveValue("Meera");
  });

  test("validates the message before continuing", async ({ page }) => {
    await page.goto("/create?occasion=sorry&package=mini");
    await actionButton(page, "Continue").click();
    await actionButton(page, "Continue").click();
    await page.getByLabel("Their name").fill("Kabir");
    await page.getByLabel("Your name").fill("Isha");
    await page.getByLabel("Your message").fill("x".repeat(401));
    await expect(page.getByText("401/400")).toBeVisible();
    await actionButton(page, "Continue").click();
    await expect(heading(page, "Make it personal")).toBeVisible();
    await expect(page.getByLabel("Your message")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Your message")).toBeFocused();
  });

  test("stepper lets the sender jump back to completed steps", async ({ page }) => {
    await page.goto("/create?occasion=birthday&package=mini");
    await actionButton(page, "Continue").click();
    await expect(heading(page, "How should it open?")).toBeVisible();
    await page.getByRole("navigation", { name: "Progress" }).getByRole("button", { name: /Occasion/ }).click();
    await expect(heading(page, "What are we celebrating?")).toBeVisible();
  });

  test("ignores invalid query values", async ({ page }) => {
    await page.goto("/create?occasion=%3Cscript%3E&package=free");
    await expect(heading(page, "What are we celebrating?")).toBeVisible();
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
    await actionButton(page, "Continue").click();
    await expect(heading(page, "How should it open?")).toBeFocused();
  });
});
