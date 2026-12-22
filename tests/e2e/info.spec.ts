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

const QUESTION = `https://wa.me/524931433020?text=${encodeURIComponent("Hola, ¿cuál es la salsa del mes?")}`;

test("la portada pregunta por la salsa del mes, en cualquier fecha", async ({ page }) => {
  await openAt(page, "2027-05-02T20:00:00-06:00");
  const section = page.getByRole("region", { name: "Pregunta por la salsa del mes" });
  await expect(section.getByRole("link", { name: "Preguntar por WhatsApp" })).toHaveAttribute("href", QUESTION);
  await expect(section).toContainText("sí llega al WhatsApp del restaurante");
});

test("elegir la salsa del mes pide confirmar o preguntar", async ({ page, context }) => {
  const sent: string[] = [];
  await context.route("https://wa.me/**", (route) => {
    sent.push(route.request().url());
    return route.fulfill({ status: 200, contentType: "text/html", body: "bloqueado" });
  });
  await openAt(page, "2026-12-26T20:00:00-06:00");
  await page.locator("main li button").filter({ hasText: /De a Dos/ }).first().click();
  const radio = (n: number, name: RegExp) =>
    page.getByRole("region", { name: `Orden ${n}` }).getByRole("radio", { name }).first();
  const alert = page.getByRole("dialog", { name: "Confirmar salsa del mes" });

  // Cancelar conserva la salsa anterior.
  await radio(1, /Cajún/).check();
  await radio(1, /Salsa del mes/).click();
  await expect(alert).toBeVisible();
  await expect(radio(1, /Salsa del mes/)).not.toBeChecked();
  await page.keyboard.press("Escape");
  await expect(alert).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "De a Dos" })).toBeVisible();
  await expect(radio(1, /Cajún/)).toBeChecked();

  // Preguntar abre WhatsApp y deja la alerta lista para confirmar al volver.
  await radio(1, /Salsa del mes/).click();
  await alert.getByRole("link", { name: "Preguntar por WhatsApp" }).click();
  await expect.poll(() => sent).toEqual([QUESTION]);
  await page.bringToFront();
  await alert.getByRole("button", { name: "Ya pregunté, confirmar salsa" }).click();
  await expect(alert).toHaveCount(0);
  await expect(radio(1, /Salsa del mes/)).toBeChecked();

  // Ya confirmada, no vuelve a preguntar en la segunda orden.
  await radio(2, /Salsa del mes/).check();
  await expect(alert).toHaveCount(0);
});

test("contacto y aviso de privacidad", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText("Javier Mina #103");
  await expect(footer).toContainText("Todos los días menos miércoles");
  await expect(footer.getByRole("link", { name: /Llamar/ })).toHaveAttribute("href", "tel:+524931433020");
  const credit = footer.getByRole("link", { name: "Áurea Studio" });
  await expect(credit).toHaveAttribute("href", "https://www.instagram.com/aurea_studio35/");
  await expect(credit).toHaveAttribute("target", "_blank");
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
