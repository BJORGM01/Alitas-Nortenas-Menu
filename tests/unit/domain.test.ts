import { describe, expect, it } from "vitest";
import { assertCanBuild, demoNote, orderPhone, type Business } from "../../src/config/activation";
import { business } from "../../src/config/business";
import raw from "../../src/data/menu.json";
import source from "../../reference/menu.json";
import { describeHours, formatNextOpening, getOpenStatus } from "../../src/domain/hours";
import { comboSavings, parseMenu, type Menu } from "../../src/domain/menu";
import { buildOrderMessage, buildWhatsAppUrl, customerSchema } from "../../src/domain/message";
import {
  addLine,
  availableSauces,
  emptyPortions,
  orderTotal,
  restoreOrder,
  serializeOrder,
  validateLine,
  type LineDraft,
  type OrderLine,
} from "../../src/domain/order";

const menu = parseMenu(raw);
const broken = (change: (m: Menu) => void) => {
  const copy = structuredClone(menu);
  change(copy);
  return () => parseMenu(copy);
};
const line = (over: Partial<OrderLine> = {}): OrderLine => ({
  lineId: "a",
  itemType: "product",
  itemId: "refresco",
  qty: 1,
  portions: [],
  notes: "",
  ...over,
});
const deADos = line({
  lineId: "b",
  itemType: "combo",
  itemId: "de-a-dos",
  portions: [
    { protein: "alitas", sauceId: "mango-habanero", spice: 3 },
    { protein: "boneless", sauceId: "bbq", spice: 1 },
  ],
});
const ana = { name: "Ana", address: "Calle Ejemplo 10", reference: "portón negro" };

describe("menú", () => {
  it("es igual a la transcripción original", () => {
    expect(raw).toEqual(source);
    expect([menu.products.length, menu.combos.length, menu.sauces.length]).toEqual([18, 4, 7]);
  });

  it("calcula el ahorro de cada combo", () => {
    expect(menu.combos.map((c) => comboSavings(c, menu.products))).toEqual([15, 45, 30, 205]);
  });

  it("rechaza datos mal armados", () => {
    expect(broken((m) => (m.combos[0].items[0].productId = "no-existe"))).toThrow("no-existe");
    expect(broken((m) => (m.products[0].price = -5))).toThrow();
    expect(broken((m) => (m.products[1].price = 170))).toThrow("deben costar lo mismo");
    expect(broken((m) => (m.products[2].id = "alitas"))).toThrow("repetidos");
    expect(broken((m) => (m.combos[0].price = 999))).toThrow("cuesta más");
  });
});

describe("opciones", () => {
  const draft = (itemId: string, itemType: "product" | "combo" = "product"): LineDraft => {
    const list = itemType === "combo" ? menu.combos : menu.products;
    const item = [...list].find((i) => i.id === itemId)!;
    return { ...line({ itemId, itemType }), portions: emptyPortions(item) };
  };

  it("exige salsa y picante, y proteína solo cuando se elige", () => {
    expect(validateLine(draft("alitas"), menu)).toEqual({
      ok: false,
      missing: ["0.sauceId", "0.spice"],
    });
    expect(validateLine(draft("litro-norteno"), menu)).toEqual({
      ok: false,
      missing: ["0.protein", "0.sauceId", "0.spice"],
    });
    expect(validateLine(draft("gringas"), menu)).toEqual({ ok: true });
  });

  it("De a Dos permite dos órdenes distintas", () => {
    expect(validateLine(draft("de-a-dos", "combo"), menu)).toMatchObject({ ok: false });
    expect(validateLine(deADos, menu)).toEqual({ ok: true });
  });

  it("la salsa del mes siempre se puede elegir y llega con ese nombre", () => {
    expect(availableSauces(menu).map((s) => s.name)).toContain("Salsa del mes");
    const special = line({
      itemId: "alitas",
      portions: [{ protein: "alitas", sauceId: menu.sauceOfTheMonth.id, spice: 2 }],
    });
    expect(validateLine(special, menu)).toEqual({ ok: true });
    expect(buildOrderMessage([special], menu, ana)).toContain("Salsa del mes, picante 2");
  });
});

describe("pedido", () => {
  it("suma con los precios del menú", () => {
    expect(orderTotal([deADos, line()], menu)).toBe(460);
    expect(orderTotal([line({ qty: 3 })], menu)).toBe(90);
  });

  it("junta líneas idénticas sin pasar de 20", () => {
    expect(addLine([line()], line({ lineId: "z", qty: 2 }))).toEqual([line({ qty: 3 })]);
    expect(addLine([line({ qty: 20 })], line({ lineId: "z" }))).toHaveLength(2);
    expect(addLine([line()], line({ lineId: "z", notes: "de cola" }))).toHaveLength(2);
  });

  it("recupera un pedido guardado válido", () => {
    expect(restoreOrder(serializeOrder([deADos]), menu)).toEqual({
      lines: [deADos],
      removed: 0,
    });
  });

  it.each([
    ["JSON dañado", "{no"],
    ["otra versión", JSON.stringify({ version: 2, lines: [line()] })],
    ["cantidad 0", serializeOrder([line({ qty: 0 })])],
    ["cantidad 21", serializeOrder([line({ qty: 21 })])],
    ["vacío", null],
  ])("descarta: %s", (_, saved) => {
    expect(restoreOrder(saved, menu)).toEqual({ lines: [], removed: 0 });
  });

  it("quita y cuenta lo que ya no se vende", () => {
    const saved = serializeOrder([
      line(),
      line({ itemId: "no-existe" }),
      { ...deADos, portions: deADos.portions.slice(1) },
      line({ itemId: "alitas", portions: [{ protein: "alitas", sauceId: "tamarindo-morita", spice: 2 }] }),
    ]);
    expect(restoreOrder(saved, menu)).toEqual({
      lines: [line()],
      removed: 3,
    });
  });
});

describe("horario de Fresnillo", () => {
  const status = (iso: string) => getOpenStatus(new Date(iso), business.hours);

  it.each([
    ["martes 18:59", "2026-12-22T18:59:00-06:00", false],
    ["martes 19:00", "2026-12-22T19:00:00-06:00", true],
    ["martes 22:29", "2026-12-22T22:29:00-06:00", true],
    ["martes 22:30", "2026-12-22T22:30:00-06:00", false],
    ["miércoles 20:00", "2026-12-23T20:00:00-06:00", false],
    ["la misma hora vista desde Tijuana", "2026-12-22T17:30:00-08:00", true],
  ])("%s", (_, iso, open) => {
    expect(status(iso).open).toBe(open);
  });

  it("salta el miércoles y abre el jueves a las 19:00", () => {
    const thursday = new Date("2026-12-24T19:00:00-06:00");
    expect(status("2026-12-22T23:00:00-06:00").nextOpening).toEqual(thursday);
    expect(status("2026-12-23T20:00:00-06:00").nextOpening).toEqual(thursday);
  });
});

describe("horario en texto", () => {
  it.each([
    ["2026-12-22T09:00:00-06:00", "hoy a las 7:00 p.m."],
    ["2026-12-22T23:00:00-06:00", "el jueves a las 7:00 p.m."],
    ["2026-12-23T20:00:00-06:00", "mañana a las 7:00 p.m."],
  ])("%s abre %s", (iso, text) => {
    const now = new Date(iso);
    expect(formatNextOpening(now, getOpenStatus(now, business.hours).nextOpening)).toBe(text);
  });

  it("describe días y horas", () => {
    expect(describeHours(business.hours)).toEqual({
      days: "Todos los días menos miércoles",
      time: "De 7:00 p.m. a 10:30 p.m.",
    });
  });
});

describe("mensaje de WhatsApp", () => {
  it("coincide con el ejemplo aprobado", () => {
    expect(buildOrderMessage([deADos, line({ notes: "de cola" })], menu, ana)).toBe(
      `*Pedido a domicilio*
Alitas Norteñas

1 x De a Dos - $430
  Orden 1: Alitas, Mango Habanero, picante 3
  Orden 2: Boneless, BBQ, picante 1
1 x Refresco - $30
  Nota: de cola

*Total: $460*
Envío: por confirmar con el negocio

Nombre: Ana
Dirección: Calle Ejemplo 10
Referencia: portón negro`,
    );
  });

  it("conserva símbolos, emojis y saltos de línea", () => {
    const notes = "Sin apio & extra #1 🌶️\ngracias";
    const message = buildOrderMessage([line({ notes })], menu, ana);
    const url = new URL(buildWhatsAppUrl(message, "525500000000"));
    expect(url.origin + url.pathname).toBe("https://wa.me/525500000000");
    expect(url.searchParams.get("text")).toBe(message);
    expect([...url.searchParams.keys()]).toEqual(["text"]);
    expect(url.hash).toBe("");
  });

  it("valida nombre y dirección", () => {
    expect(customerSchema.safeParse({ name: " A ", address: "corta", reference: "" }).success).toBe(false);
    expect(customerSchema.safeParse(ana).success).toBe(true);
  });
});

describe("activación", () => {
  const ready: Business = {
    ...business,
    whatsappVerified: true,
    hoursConfirmed: true,
    privacyContact: "contacto de prueba",
  };

  it("solo activa con todo confirmado", () => {
    expect(() => assertCanBuild("active", ready)).not.toThrow();
    expect(() => assertCanBuild("active", { ...ready, whatsappVerified: false })).toThrow("WhatsApp");
    expect(() => assertCanBuild("active", { ...ready, hoursConfirmed: false })).toThrow("horario");
    expect(() => assertCanBuild("active", { ...ready, privacyContact: " " })).toThrow("privacidad");
    expect(() => assertCanBuild("active", business)).toThrow();
    expect(() => assertCanBuild("demo", business)).not.toThrow();
  });

  it("en demo solo usa el número del negocio con permiso explícito, y lo dice", () => {
    const open = { ...business, demoToBusiness: true };
    const closed = { ...business, demoToBusiness: false };
    expect(orderPhone("demo", open, "525500000000")).toBe("524931433020");
    expect(demoNote("demo", open)).toContain("sí llega al WhatsApp del restaurante");
    expect(orderPhone("demo", closed, "525500000000")).toBe("525500000000");
    expect(orderPhone("demo", closed, undefined)).toBeNull();
    expect(orderPhone("demo", closed, `52${business.phone}`)).toBeNull();
    expect(demoNote("demo", closed)).toContain("no al restaurante");
    expect(demoNote("active", ready)).toBeNull();
    expect(orderPhone("active", ready, "525500000000")).toBe("524931433020");
  });
});
