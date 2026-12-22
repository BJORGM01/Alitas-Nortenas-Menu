import { expect, test } from "@playwright/test";

test("la portada se abre en modo demo y no se indexa", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Alitas con salsa de verdad" })).toBeVisible();
  await expect(page.getByText("Propuesta de demostración")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});
