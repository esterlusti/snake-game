import { expect, test } from "@playwright/test";

test("snake game loads and is interactive", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /snake/i })).toBeVisible();
  const canvas = page.locator("canvas");
  await expect(canvas).toBeVisible();
  await expect(page.getByText("SCORE")).toBeVisible();
  await expect(page.getByText("HIGH")).toBeVisible();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Space");
});
