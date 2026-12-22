import { expect, test, type Page } from "@playwright/test";

const pick = (page: Page, name: RegExp) => page.locator("main li button").filter({ hasText: name }).first();
const ready = (page: Page) => expect(page.locator('[data-ready="true"]')).toBeAttached();

test("una nota con código se muestra como texto y no sale nada a otros sitios", async ({ page, baseURL }) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("dialog", (d) => {
    problems.push("se ejecutó código de la nota");
    void d.dismiss();
  });
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(baseURL!)) problems.push(`salida a ${r.url()}`);
  });

  await page.goto("/");
  await ready(page);
  await pick(page, /Refresco/).click();
  const note = '<img src=x onerror="alert(1)">';
  await page.getByRole("dialog").getByRole("textbox").fill(note);
  await page.getByRole("button", { name: /Agregar \$/ }).click();
  await page.getByRole("button", { name: /Ver mi pedido/ }).click();
  await expect(page.getByRole("dialog")).toContainText(note);
  await page.getByRole("button", { name: "Mostrar en el local" }).click();
  await expect(page.getByRole("dialog")).toContainText(note);
  expect(problems).toEqual([]);
});

test("el navegador bloquea código que no es del sitio", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  const ran = await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "window.__ajeno = true";
    document.body.append(script);
    return "__ajeno" in window;
  });
  expect(ran).toBe(false);
});

test("la dirección no puede cambiar el modo ni el número", async ({ page }) => {
  await page.goto("/?mode=active&PUBLIC_APP_MODE=active&phone=5215555555555&whatsapp=5215555555555");
  await ready(page);
  await expect(page.getByText("Propuesta de demostración", { exact: true })).toBeVisible();
  expect(await page.content()).not.toContain("5215555555555");
});

test("un pedido guardado alterado no cambia precios ni rompe la página", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("an-order", '{"version":1,"lines":[{"itemId":"refresco","price":1,"qty":-5}]}');
    localStorage.setItem("an-total", "no es un número");
  });
  await page.goto("/");
  await ready(page);
  await expect(pick(page, /Refresco/)).toContainText("$30");
  await expect(page.getByRole("button", { name: /Ver mi pedido/ })).toHaveCount(0);
});
