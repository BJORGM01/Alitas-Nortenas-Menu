# Alitas Norteñas Digital Menu: Data Model

There is no database in v1. These are file and browser structures, validated with Zod.

## 1. Entities and Relationships

### Menu (`src/data/menu.json`, source: `reference/menu.json`)
| Entity | Fields | Rules |
|---|---|---|
| Category | id, name | unique id |
| Sauce | id, name, description, starred | unique id |
| SauceOfTheMonth | id, name, description, month `YYYY-MM`, image | selectable only during its month, Mexico City time |
| Product | id, category, name, description, price, starred, portions, proteinChoice, image | price is a positive integer; portions >= 0; category exists |
| Combo | id, name, price, portions, proteinChoice, image, items[{productId, qty}] | every productId exists; savings >= 0 |

`portions` is how many wings/boneless servings need options. In combos, `alitas` in `items` stands for "alitas o boneless", which cost the same ($160). A test must fail if those two prices stop matching, because savings would then depend on the choice.

### Business settings (`src/config/business.ts`)
| Field | Initial value | Status |
|---|---|---|
| name | Alitas Norteñas | confirmed |
| address | Javier Mina #103, Fresnillo, Zacatecas | street confirmed, city inferred |
| phone | 4931433020 | from the delivery post |
| whatsappVerified | false | owner must confirm |
| hours | Thu to Tue 19:00-22:30, Wed closed | provisional |
| hoursConfirmed | false | owner must confirm |
| privacyContact | null | owner must provide |
| instagram | https://www.instagram.com/alitasnortenas.fllo/ | confirmed |

Active mode requires `whatsappVerified`, `hoursConfirmed` and `privacyContact`.

### Order (localStorage key `an-order`)
```ts
type Portion = {
  protein: "alitas" | "boneless";
  sauceId: string;
  spice: 1 | 2 | 3 | 4 | 5;
};
type OrderLine = {
  lineId: string;
  itemType: "product" | "combo";
  itemId: string;
  qty: number;          // integer 1-20
  portions: Portion[];  // length equals the item's portions
  notes: string;        // max 200
};
type SavedOrder = { version: 1; lines: OrderLine[] };
```
Prices are not saved. For the Alitas and Boneless products, protein is set by the product. Quantity repeats the same options; a different combination is a new line.

### Customer (memory only)
| Field | Rule |
|---|---|
| name | required, 2-60 characters |
| address | required, 8-160 characters |
| reference | optional, up to 160 characters |

Never saved in localStorage, cookies, logs or analytics.

## 2. Row Level Security Policies
Not applicable for v1: there is no database.

## 3. Indexes
Not applicable for v1: there is no database.

## 4. Migrations Policy
Not applicable to a database. If `SavedOrder` changes, increase `version` and discard older versions.

## 5. Seed Data
`reference/menu.json` holds the full transcribed menu: 5 categories, 7 regular sauces, 18 products and 4 combos. Tests use this data plus deliberately broken copies (missing productId, negative price, past sauce month).
