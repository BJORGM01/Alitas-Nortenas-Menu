import { z } from "zod";

const id = z.string().regex(/^[a-z0-9-]+$/);
const price = z.number().int().positive();

const sauce = z.object({
  id,
  name: z.string().min(1),
  description: z.string().min(1),
  starred: z.boolean(),
});

const itemBase = {
  id,
  name: z.string().min(1),
  price,
  portions: z.number().int().min(0),
  proteinChoice: z.boolean(),
  image: id,
};

const product = z.object({
  ...itemBase,
  category: id,
  description: z.string(),
  starred: z.boolean(),
});

const combo = z.object({
  ...itemBase,
  items: z.array(z.object({ productId: id, qty: z.number().int().positive() })).min(1),
});

export const menuSchema = z
  .object({
    currency: z.literal("MXN"),
    categories: z.array(z.object({ id, name: z.string().min(1) })).min(1),
    sauces: z.array(sauce).min(1),
    sauceOfTheMonth: z.object({
      id,
      name: z.string().min(1),
      description: z.string().min(1),
      month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
      image: id,
    }),
    products: z.array(product).min(1),
    combos: z.array(combo),
  })
  .superRefine((menu, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    const unique = (label: string, ids: string[]) => {
      if (new Set(ids).size !== ids.length) fail(`Hay ids repetidos en ${label}`);
    };
    unique("categorías", menu.categories.map((c) => c.id));
    unique("salsas", [...menu.sauces.map((s) => s.id), menu.sauceOfTheMonth.id]);
    unique("productos y combos", [...menu.products, ...menu.combos].map((i) => i.id));

    const categories = new Set(menu.categories.map((c) => c.id));
    const prices = new Map(menu.products.map((p) => [p.id, p.price]));
    for (const p of menu.products) {
      if (!categories.has(p.category)) fail(`${p.name}: no existe la categoría ${p.category}`);
    }
    // Los combos dicen "alitas o boneless": el ahorro solo es único si cuestan lo mismo.
    if (prices.get("alitas") !== prices.get("boneless")) {
      fail("Alitas y boneless deben costar lo mismo para calcular el ahorro de los combos");
    }
    for (const c of menu.combos) {
      let sum = 0;
      for (const item of c.items) {
        const itemPrice = prices.get(item.productId);
        if (itemPrice === undefined) fail(`${c.name}: no existe el producto ${item.productId}`);
        else sum += itemPrice * item.qty;
      }
      if (sum < c.price) fail(`${c.name}: cuesta más que sus productos por separado`);
    }
  });

export type Menu = z.infer<typeof menuSchema>;
export type Product = Menu["products"][number];
export type Combo = Menu["combos"][number];
export type MenuItem = Product | Combo;
export type ItemType = "product" | "combo";

export function parseMenu(data: unknown): Menu {
  return menuSchema.parse(data);
}

export function findItem(menu: Menu, type: ItemType, itemId: string): MenuItem | undefined {
  const list: MenuItem[] = type === "combo" ? menu.combos : menu.products;
  return list.find((i) => i.id === itemId);
}

export function comboSavings(combo: Combo, products: Product[]): number {
  const separate = combo.items.reduce((sum, item) => {
    const found = products.find((p) => p.id === item.productId);
    if (!found) throw new Error(`No existe el producto ${item.productId}`);
    return sum + found.price * item.qty;
  }, 0);
  return separate - combo.price;
}

/** Contenido de un combo en texto, por ejemplo "2 alitas o boneless". */
export function comboContents(combo: Combo, products: Product[]): string[] {
  return combo.items.map(({ productId, qty }) => {
    const name =
      productId === "alitas"
        ? "Alitas o boneless"
        : (products.find((p) => p.id === productId)?.name ?? productId);
    return qty > 1 ? `${qty} x ${name}` : name;
  });
}

export const money = (pesos: number) => `$${pesos.toLocaleString("en-US")}`;
