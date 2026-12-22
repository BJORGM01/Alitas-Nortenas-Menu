# Alitas Norteñas Digital Menu: Product Requirements Document

## 1. Problem and Users
- Problem: the menu lives in Instagram images. It does not show combo savings, highlight the sauce of the month or help a customer put together a complete order (product, sauce, spice level).
- Primary user: a customer in Fresnillo, Zacatecas, on a phone, either seated at the restaurant or ordering delivery. Today they read the image or ask staff, and pay cash.
- Buyer: the restaurant owner, who has not been contacted yet. The builder will show the app in person on Saturday 2026-12-26 and try to sell it on the spot.
- Maintainer: the builder (semi-technical, does not code). They edit prices.
- Success metric for v1: a first-time user completes a valid order in under 2 minutes without help, in 3 out of 3 supervised trials.

## 2. Core Loop
1. The customer opens the link or scans the QR and sees the menu without logging in.
2. They pick a product or combo.
3. For each wings/boneless portion they choose protein (when applicable), sauce and spice level 1 to 5.
4. They review quantities, notes and total.
5. They choose "En el local" or "A domicilio".
6. En el local: a full-screen order ticket is shown to staff. A domicilio: WhatsApp opens with the complete message, which the customer sends.

The app never confirms that the restaurant accepted an order. Staff do that in person or over WhatsApp.

## 3. Scope v1 (Must + Should)
| ID | Feature | Priority | Notes |
|---|---|---|---|
| F-01 | Menu by category | Must | 18 products, 4 combos, prices in MXN |
| F-02 | Product detail with options | Must | Protein, sauce, spice, quantity, notes |
| F-03 | Combos with calculated savings | Must | Never hard-code the savings |
| F-04 | Order review and total | Must | Survives a page reload |
| F-05 | WhatsApp handoff for delivery | Must | Name, address, address reference |
| F-06 | On-screen ticket for dine-in | Must | Readable at arm's length |
| F-07 | Demo and active modes | Must | See acceptance criteria |
| F-08 | Cover and sauce of the month | Must | The flavor is never named; a button asks for it by WhatsApp (user decision, 2026-12-22) |
| F-09 | Open/closed status, address, hours, phone | Must | Fixed to Fresnillo local time |
| F-10 | Privacy notice | Must | Simplified notice beside the delivery form, full page at /privacidad |
| F-11 | Stable public URL for the QR | Must | The user makes a static QR in InDesign; the app does not generate it |
| F-12 | Link preview for WhatsApp | Should | Open Graph title and image |

## 4. Out of Scope (v2 list)
Explicitly NOT built in v1. Do not implement any of these even if convenient:
online payment, accounts, loyalty points, favorites, ratings or reviews, owner admin panel, courier tracking, push notifications, multi-client platform, pickup orders, delivery fee calculation, search, multiple languages, native app, 2x1 promotion (no longer valid).

Business data stays separate from components so the next client can reuse the code. That is the only provision for multiple clients.

## 5. Acceptance Criteria (EARS format)
- AC-01: The system shall show every product, combo and price exactly as in `reference/menu.json`.
- AC-02: The system shall calculate combo savings as the sum of its item prices minus the combo price: Pal Patrón $15, Pa los Compas $45, De a Dos $30, La Cuadrilla $205.
- AC-03: When a customer adds an item with one or more portions, the system shall require sauce and spice level for each portion, and protein when `proteinChoice` is true.
- AC-04: When a customer configures De a Dos, the system shall allow a different protein, sauce and spice level for each of its 2 portions.
- AC-05: If a required option is missing, then the system shall keep the sheet open, move focus to the first missing option and state what is missing in text.
- AC-06: When the order changes, the system shall update the total from current menu prices.
- AC-07: When the page is reloaded, the system shall restore the order but not the name or address.
- AC-08: When a delivery order is submitted with valid name and address, the system shall open WhatsApp with the complete message for the configured number.
- AC-09: The delivery message and screen shall state "Envío: por confirmar con el negocio" and shall not add a fee to the total.
- AC-10: If WhatsApp does not open, then the system shall offer "Copiar pedido" and show the phone number.
- AC-11: When "En el local" is chosen, the system shall show the ticket with items, options, notes, total and the time it was generated.
- AC-12: While in demo mode, the system shall show "Propuesta de demostración" on every page, send orders to the restaurant when `demoToBusiness` is true or else to the demo number, say on screen who receives them and emit `noindex, nofollow`.
- AC-13: While in active mode, the system shall hide the demo notice, use the business number and allow indexing.
- AC-14: If active mode is built without a verified WhatsApp number, confirmed hours and a privacy contact, then the build shall fail with a message naming what is missing.
- AC-15: While the restaurant is closed, the system shall show the next opening time and a warning before sending, without blocking the order.
- AC-16: The system shall show "Imagen ilustrativa" wherever AI-generated food images appear in product detail, and once in the footer.
- AC-17: The system shall not transmit or store the customer's name or address, other than placing them in the WhatsApp link the customer opens.
- AC-18: When a customer picks "Salsa del mes", the system shall ask whether they already asked which one it is, and offer to confirm it, ask by WhatsApp or choose another. It asks once per item. The question goes to the same number as orders.

## 6. Edge Cases
1. Price changed since the order was saved: recalculate and tell the customer.
2. Saved item no longer exists: remove it and tell the customer.
3. Corrupt or old local storage: discard it and start an empty order.
4. Wednesday, before 19:00, after 22:30, or a phone in another timezone: status uses America/Mexico_City.
5. Notes with emojis, line breaks, `&`, `#` or accents: encoded correctly in the message.
6. WhatsApp missing or blocked: copy fallback (AC-10).
7. Image fails to load: neutral placeholder with the product name.
8. Quantity: integers from 1 to 20. Notes: 200 characters maximum.
9. Customer returns from WhatsApp after asking about the sauce: the alert is still open, ready to confirm.
10. Connection drops after load: the order can still be built and shown on screen.

## 7. Assumptions Log
| # | Assumption | Made because | User can veto |
|---|---|---|---|
| A-01 | Open Thursday to Tuesday, 19:00 to 22:30 | Posts disagree (18:00 or 19:00); this fits both | yes, confirm with owner |
| A-02 | 493-143-3020 has WhatsApp | Checked by the user on 2026-12-22 | resolved |
| A-03 | Restaurant is in Fresnillo, Zacatecas | Area code, handle and local events | yes |
| A-04 | Sauce of the month has no extra cost | Not specified | yes |
| A-05 | Spice level applies only to wings, boneless and litros, alone or in combos | Not specified | yes |
| A-06 | Papas Salseadas and Rancheras have no sauce selector; customers can use notes | Not specified | yes, ask owner |
| A-07 | Stars mean house favorites | The printed menu has no legend | yes |
| A-08 | "Agua del día ½" means half a liter | Printed as "½" | yes |
| A-09 | Pieces per order are not shown | The menu does not say | yes, ask owner |
| A-10 | Drink flavors go in notes | The menu does not list them | yes |
| A-11 | Spanish only, prices in MXN | Local audience | yes |

## 8. Non-Functional Requirements
- Performance on mobile: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1. Lighthouse performance and accessibility >= 90.
- Accessibility: WCAG 2.2 AA (details in DESIGN.md).
- Security: pass Phase 5 in TASKS.md before any deploy.
- Compliance: LFPDPPP (Mexico). Name and address are used only to compose the message. The notice needs the owner's details before activation.
- Cost: 0 USD per month during the proposal.

## 9. Definition of Done for v1
- Core loop works on the deployed demo URL from a real Android phone and a real iPhone.
- All Must features pass their acceptance criteria.
- Security audit has no critical or high findings.
- Demo order reaches the number set by `demoToBusiness`.
- Footer credits Áurea Studio with a link to its Instagram.
- QR opens the demo URL.
- Active mode has been tested locally, so activation after payment only needs verified data and hosting changes.
