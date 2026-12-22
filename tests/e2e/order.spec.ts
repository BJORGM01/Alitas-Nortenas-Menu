import { expect, test, type Page } from "@playwright/test";

let whatsapp: string[];
let outside: string[];

test.beforeEach(async ({ page, context }) => {
  whatsapp = [];
  outside = [];
  await context.route(
    (url) => url.hostname !== "localhost",
    (route) => {
      const url = route.request().url();
      (url.startsWith("https://wa.me/") ? whatsapp : outside).push(url);
      return route.fulfill({ status: 200, contentType: "text/html", body: "bloqueado" });
    },
  );
  await page.goto("/");
  await expect(page.locator('[data-ready="true"]')).toBeAttached();
});

const item = (page: Page, name: RegExp) => page.locator("main li button").filter({ hasText: name }).first();
const sheet = (page: Page) => page.getByRole("dialog");
const openOrder = (page: Page) => page.getByRole("button", { name: /Ver mi pedido/ }).click();

async function addSoda(page: Page) {
  await item(page, /Refresco/).click();
  await sheet(page).getByRole("button", { name: /Agregar \$/ }).click();
  await expect(sheet(page)).toHaveCount(0);
}

test("domicilio: combo con dos órdenes distintas hasta WhatsApp", async ({ page }) => {
  await item(page, /De a Dos/).click();
  const add = sheet(page).getByRole("button", { name: /Agregar \$430/ });
  await add.click();
  await expect(sheet(page).getByText("Falta elegir la salsa.")).toHaveCount(2);

  const first = sheet(page).getByRole("region", { name: "Orden 1" });
  const second = sheet(page).getByRole("region", { name: "Orden 2" });
  await first.getByRole("radio", { name: "Alitas" }).check();
  await first.getByRole("radio", { name: /Mango Habanero/ }).check();
  await first.getByRole("radio", { name: "3", exact: true }).check();
  await second.getByRole("radio", { name: "Boneless" }).check();
  await second.getByRole("radio", { name: /BBQ/ }).first().check();
  await second.getByRole("radio", { name: "1", exact: true }).check();
  await add.click();
  await expect(sheet(page)).toHaveCount(0);
  await addSoda(page);

  await openOrder(page);
  await expect(page.getByTestId("total")).toHaveText("$460");
  await page.getByRole("button", { name: "Pedir a domicilio" }).click();
  await page.getByRole("button", { name: "Continuar en WhatsApp" }).click();
  await expect(page.getByText("Escribe tu nombre (al menos 2 letras).")).toBeVisible();
  expect(whatsapp).toHaveLength(0);

  await page.getByLabel("Nombre").fill("Ana");
  await page.getByLabel("Calle, número y colonia").fill("Calle Ejemplo 10");
  await page.getByRole("button", { name: "Continuar en WhatsApp" }).click();
  await expect(page.getByText("Termina de enviarlo en WhatsApp")).toBeVisible();
  await expect.poll(() => whatsapp.length).toBe(1);

  const url = new URL(whatsapp[0]);
  expect(url.pathname).toBe("/524931433020");
  const text = url.searchParams.get("text")!;
  expect(text).toMatch(/^\*Pedido a domicilio\*/);
  expect(text).not.toContain("DEMO");
  expect(text).toContain("Orden 1: Alitas, Mango Habanero, picante 3");
  expect(text).toContain("Orden 2: Boneless, BBQ, picante 1");
  expect(text).toContain("*Total: $460*");
  expect(outside).toEqual([]);

  const saved = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
  expect(saved).toContain("de-a-dos");
  expect(saved).not.toContain("Ana");
  expect(saved).not.toContain("Ejemplo");
});

test("en el local: la comanda muestra el pedido sin salir a WhatsApp", async ({ page }) => {
  await item(page, /^\s*(Favorito de la casa\.)?\s*Alitas/).click();
  await sheet(page).getByRole("radio", { name: /Mango Habanero/ }).check();
  await sheet(page).getByRole("radio", { name: "5", exact: true }).check();
  await sheet(page).getByRole("button", { name: "Agregar uno" }).click();
  await sheet(page).getByRole("button", { name: /Agregar \$/ }).click();
  await openOrder(page);
  const total = await page.getByTestId("total").textContent();
  await page.getByRole("button", { name: "Mostrar en el local" }).click();
  await expect(page.getByRole("heading", { name: "Comanda" })).toBeVisible();
  await expect(sheet(page)).toContainText("Mango Habanero, picante 5");
  await expect(sheet(page)).toContainText(total!);
  await expect(sheet(page)).toContainText("este pedido no es real");
  expect(whatsapp).toEqual([]);
});

test("editar, cambiar cantidad y quitar", async ({ page }) => {
  await addSoda(page);
  await openOrder(page);
  await sheet(page).getByRole("button", { name: "Agregar uno" }).click();
  await expect(page.getByTestId("total")).toHaveText("$60");
  await page.getByRole("button", { name: "Editar Refresco" }).click();
  await page.getByLabel("Notas (opcional)").fill("de cola");
  await page.getByRole("button", { name: /Guardar/ }).click();
  await expect(sheet(page)).toContainText("Nota: de cola");
  await page.getByRole("button", { name: "Quitar Refresco" }).click();
  await expect(page.getByText("Tu pedido está vacío")).toBeVisible();
});

test("el botón atrás cierra la ventana y el pedido sobrevive a recargar", async ({ page }) => {
  await item(page, /De a Dos/).click();
  await expect(sheet(page)).toBeVisible();
  await page.goBack();
  await expect(sheet(page)).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await addSoda(page);
  await page.reload();
  await expect(page.getByRole("button", { name: /Ver mi pedido \(1\)/ })).toContainText("$30");
});

test("no se desborda en un teléfono de 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const overflow = () =>
    page.evaluate(() => {
      const box = document.querySelector("dialog") ?? document.documentElement;
      return box.scrollWidth - box.clientWidth;
    });
  expect(await overflow()).toBeLessThanOrEqual(0);
  await item(page, /De a Dos/).click();
  expect(await overflow()).toBeLessThanOrEqual(0);
  await page.goBack();
  await addSoda(page);
  await openOrder(page);
  await page.getByRole("button", { name: "Pedir a domicilio" }).click();
  expect(await overflow()).toBeLessThanOrEqual(0);
});
