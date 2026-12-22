import { expect, test, type Page } from "@playwright/test";

async function openAt(page: Page, iso: string) {
  await page.clock.setFixedTime(new Date(iso));
  await page.goto("/");
  await expect(page.locator('[data-ready="true"]')).toBeAttached();
}

test.describe("desde un teléfono con hora de Tijuana", () => {
  test.use({ timezoneId: "America/Tijuana" });

  test("el estado usa la hora de Fresnillo", async ({ page }) => {
    await openAt(page, "2026-12-22T19:30:00-06:00");
    await expect(page.getByTestId("status")).toHaveText("Abierto, cierra a las 10:30 p.m.");
  });
});

test("cerrado: dice cuándo abre y avisa sin bloquear el pedido", async ({ page }) => {
  await openAt(page, "2026-12-22T23:00:00-06:00");
  await expect(page.getByTestId("status")).toHaveText("Cerrado, abre el jueves a las 7:00 p.m.");
  await page.locator("main li button").filter({ hasText: /Refresco/ }).click();
  await page.getByRole("button", { name: /Agregar \$/ }).click();
  await page.getByRole("button", { name: /Ver mi pedido/ }).click();
  await page.getByRole("button", { name: "Pedir a domicilio" }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "Ahora está cerrado. Abre el jueves a las 7:00 p.m. Puedes mandar tu mensaje",
  );
  await expect(page.getByRole("button", { name: "Continuar en WhatsApp" })).toBeEnabled();
});

test("la salsa del mes abre alitas con esa salsa elegida", async ({ page }) => {
  await openAt(page, "2026-12-26T20:00:00-06:00");
  await page.getByRole("button", { name: "Pedir alitas con esta salsa" }).click();
  await expect(page.getByRole("radio", { name: /Tamarindo y Chile Morita/ })).toBeChecked();
});

test("la salsa de un mes pasado desaparece", async ({ page }) => {
  await openAt(page, "2027-01-02T20:00:00-06:00");
  await expect(page.getByRole("button", { name: "Pedir alitas con esta salsa" })).toHaveCount(0);
  await page.locator("main li button").filter({ hasText: /Boneless/ }).last().click();
  await expect(page.getByRole("radio", { name: /BBQ/ }).first()).toBeAttached();
  await expect(page.getByRole("radio", { name: /Tamarindo/ })).toHaveCount(0);
});

test("contacto y aviso de privacidad", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText("Javier Mina #103");
  await expect(footer).toContainText("Todos los días menos miércoles");
  await expect(footer.getByRole("link", { name: /Llamar/ })).toHaveAttribute("href", "tel:+524931433020");
  await footer.getByRole("link", { name: "Aviso de privacidad" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Aviso de privacidad" })).toBeVisible();
  await expect(page.getByText("Propuesta de demostración")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("vista previa del enlace con imagen que sí existe", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Alitas Norteñas/);
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(image).toMatch(/^https:\/\/demo\.example\/.+\.jpe?g$/);
  const response = await request.get(new URL(image!).pathname);
  expect(response.ok()).toBe(true);
  expect((await response.body()).length).toBeLessThan(300_000);
});
