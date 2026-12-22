import { z } from "zod";
import type { AppMode } from "../config/mode";
import { findItem, money, type Menu } from "./menu";
import { orderTotal, type OrderLine, type Portion } from "./order";

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Escribe tu nombre (al menos 2 letras).")
    .max(60, "Usa 60 letras o menos."),
  address: z
    .string()
    .trim()
    .min(8, "Escribe la calle y el número (al menos 8 letras).")
    .max(160, "Usa 160 letras o menos."),
  reference: z.string().trim().max(160, "Usa 160 letras o menos."),
});

export type Customer = z.infer<typeof customerSchema>;

export function sauceName(menu: Menu, sauceId: string): string {
  if (sauceId === menu.sauceOfTheMonth.id) return menu.sauceOfTheMonth.name;
  return menu.sauces.find((s) => s.id === sauceId)?.name ?? sauceId;
}

export function describePortions(portions: Portion[], menu: Menu, showProtein: boolean): string[] {
  return portions.map((p, i) => {
    const prefix = portions.length > 1 ? `Orden ${i + 1}: ` : "";
    const kind = showProtein ? `${p.protein === "alitas" ? "Alitas" : "Boneless"}, ` : "";
    return `${prefix}${kind}${sauceName(menu, p.sauceId)}, picante ${p.spice}`;
  });
}

export function buildOrderMessage(
  lines: OrderLine[],
  menu: Menu,
  customer: Customer,
  mode: AppMode,
): string {
  const body = lines.flatMap((line) => {
    const item = findItem(menu, line.itemType, line.itemId);
    if (!item) throw new Error(`No existe ${line.itemId} en el menú`);
    return [
      `${line.qty} x ${item.name} - ${money(item.price * line.qty)}`,
      ...describePortions(line.portions, menu, item.proteinChoice).map((d) => `  ${d}`),
      ...(line.notes ? [`  Nota: ${line.notes}`] : []),
    ];
  });
  return [
    `${mode === "demo" ? "[DEMO] " : ""}*Pedido a domicilio*`,
    "Alitas Norteñas",
    "",
    ...body,
    "",
    `*Total: ${money(orderTotal(lines, menu))}*`,
    "Envío: por confirmar con el negocio",
    "",
    `Nombre: ${customer.name}`,
    `Dirección: ${customer.address}`,
    ...(customer.reference ? [`Referencia: ${customer.reference}`] : []),
  ].join("\n");
}

/** Pregunta que se manda desde el botón de la salsa del mes. */
export function buildSauceQuestion(mode: AppMode): string {
  return `${mode === "demo" ? "[DEMO] " : ""}Hola, ¿cuál es la salsa del mes?`;
}

export function buildWhatsAppUrl(message: string, phone: string): string {
  if (!/^52\d{10}$/.test(phone)) throw new Error("El WhatsApp debe ser 52 más 10 dígitos");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
