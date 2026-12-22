import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function check(page: Page) {
  // Espera a que terminen las animaciones: a media transición el contraste no es real.
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
}

const pick = (page: Page, name: RegExp) => page.locator("main li button").filter({ hasText: name }).first();

test("accesibilidad de cada pantalla", async ({ page }) => {
  test.slow();
  await page.goto("/");
  await expect(page.locator('[data-ready="true"]')).toBeAttached();
  await check(page);
  await pick(page, /De a Dos/).click();
  await page.getByRole("button", { name: /Agregar \$/ }).click();
  await page.getByRole("radio", { name: "3", exact: true }).first().check();
  await check(page);
  await page.getByRole("radio", { name: /Salsa del mes/ }).first().click();
  await expect(page.getByRole("dialog", { name: "Confirmar salsa del mes" })).toBeVisible();
  await check(page);
  await page.goBack();
  await pick(page, /Refresco/).click();
  await page.getByRole("button", { name: /Agregar \$/ }).click();
  await page.getByRole("button", { name: /Ver mi pedido/ }).click();
  await page.getByRole("button", { name: "Pedir a domicilio" }).click();
  await page.getByRole("button", { name: "Continuar en WhatsApp" }).click();
  await check(page);
  await page.getByRole("button", { name: "Mostrar en el local" }).click();
  await check(page);
  await page.goto("/privacidad");
  await check(page);
});

test("con teclado: Escape cierra y regresa al producto", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-ready="true"]')).toBeAttached();
  const product = pick(page, /Refresco/);
  await product.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(product).toBeFocused();
});

test("en computadora el pedido se ve junto al menú", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const order = page.getByRole("complementary", { name: "Mi pedido" });
  await expect(order).toContainText("Tu pedido está vacío");
  await pick(page, /Refresco/).click();
  await page.getByRole("button", { name: /Agregar \$/ }).click();
  await expect(order.getByTestId("total")).toHaveText("$30");
  await expect(page.getByRole("button", { name: /Ver mi pedido/ })).toHaveCount(0);
  await order.getByRole("button", { name: "Mostrar en el local" }).click();
  await expect(page.getByRole("heading", { name: "Comanda" })).toBeVisible();
});
