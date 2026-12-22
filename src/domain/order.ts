import { z } from "zod";
import { currentMonth } from "./hours";
import { findItem, type Menu, type MenuItem } from "./menu";

export const MAX_QTY = 20;
export const MAX_NOTES = 200;

const protein = z.enum(["alitas", "boneless"]);
const spice = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);

const portionSchema = z.object({ protein, sauceId: z.string(), spice });

const lineSchema = z.object({
  lineId: z.string().min(1),
  itemType: z.enum(["product", "combo"]),
  itemId: z.string(),
  qty: z.number().int().min(1).max(MAX_QTY),
  portions: z.array(portionSchema),
  notes: z.string().max(MAX_NOTES),
});

const savedOrderSchema = z.object({ version: z.literal(1), lines: z.array(lineSchema) });

export type Protein = z.infer<typeof protein>;
export type Spice = z.infer<typeof spice>;
export type Portion = z.infer<typeof portionSchema>;
export type PortionDraft = Partial<Portion>;
export type OrderLine = z.infer<typeof lineSchema>;
export type LineDraft = Omit<OrderLine, "portions"> & { portions: PortionDraft[] };
export type SavedOrder = z.infer<typeof savedOrderSchema>;

export type SauceOption = { id: string; name: string; description: string; ofTheMonth: boolean };

export function availableSauces(menu: Menu, now: Date): SauceOption[] {
  const regular = menu.sauces.map((s) => ({ ...s, ofTheMonth: false }));
  const special = menu.sauceOfTheMonth;
  return special.month === currentMonth(now)
    ? [{ ...special, ofTheMonth: true }, ...regular]
    : regular;
}

/** La proteína viene fija en Alitas y Boneless; en lo demás la elige el cliente. */
export function emptyPortions(item: MenuItem): PortionDraft[] {
  const fixed: PortionDraft =
    !item.proteinChoice && (item.id === "alitas" || item.id === "boneless")
      ? { protein: item.id }
      : {};
  return Array.from({ length: item.portions }, () => ({ ...fixed }));
}

export type LineCheck = { ok: true } | { ok: false; missing: string[] };

/** "missing" usa claves como "0.sauceId": número de orden y opción que falta. */
export function validateLine(line: LineDraft, menu: Menu, now: Date): LineCheck {
  const item = findItem(menu, line.itemType, line.itemId);
  if (!item || line.portions.length !== item.portions) return { ok: false, missing: ["item"] };
  const sauces = new Set(availableSauces(menu, now).map((s) => s.id));
  const fixed = emptyPortions(item);
  const missing: string[] = [];
  line.portions.forEach((p, i) => {
    const expected = fixed[i].protein;
    if (!protein.safeParse(p.protein).success || (expected && p.protein !== expected)) {
      missing.push(`${i}.protein`);
    }
    if (!p.sauceId || !sauces.has(p.sauceId)) missing.push(`${i}.sauceId`);
    if (!spice.safeParse(p.spice).success) missing.push(`${i}.spice`);
  });
  return missing.length ? { ok: false, missing } : { ok: true };
}

export function orderTotal(lines: OrderLine[], menu: Menu): number {
  return lines.reduce((sum, line) => {
    const item = findItem(menu, line.itemType, line.itemId);
    if (!item) throw new Error(`No existe ${line.itemId} en el menú`);
    return sum + item.price * line.qty;
  }, 0);
}

export const orderCount = (lines: OrderLine[]) => lines.reduce((n, l) => n + l.qty, 0);

/** Agrega la línea; si ya hay una idéntica con espacio, solo suma la cantidad. */
export function addLine(lines: OrderLine[], line: OrderLine): OrderLine[] {
  const key = (l: OrderLine) => JSON.stringify([l.itemType, l.itemId, l.portions, l.notes]);
  const same = lines.find((l) => key(l) === key(line) && l.qty + line.qty <= MAX_QTY);
  return same
    ? lines.map((l) => (l === same ? { ...l, qty: l.qty + line.qty } : l))
    : [...lines, line];
}

/** Ordena las llaves para que dos porciones iguales siempre se comparen iguales. */
export function toLine(draft: LineDraft): OrderLine {
  return lineSchema.parse({ ...draft, notes: draft.notes.trim() });
}

export type RestoredOrder = { lines: OrderLine[]; removed: number };

/** Lee un pedido guardado. Lo dañado se descarta y lo que ya no se vende se quita. */
export function restoreOrder(raw: string | null, menu: Menu, now: Date): RestoredOrder {
  if (!raw) return { lines: [], removed: 0 };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { lines: [], removed: 0 };
  }
  const parsed = savedOrderSchema.safeParse(data);
  if (!parsed.success) return { lines: [], removed: 0 };
  const lines = parsed.data.lines.filter((l) => validateLine(l, menu, now).ok);
  return { lines, removed: parsed.data.lines.length - lines.length };
}

export function serializeOrder(lines: OrderLine[]): string {
  return JSON.stringify({ version: 1, lines } satisfies SavedOrder);
}