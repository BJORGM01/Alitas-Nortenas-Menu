# Alitas Norteñas Digital Menu: Design Specification

## 1. Design Direction
**Northern night grill.** The dark table and ember light of the photos, with the logo's ink outline, cream ribbon and engraved ranch drawings. The signature element is the order itself: a cream paper ticket, like the note taken in a restaurant.

The user's references ask for dark food photography, so the dark theme is deliberate.

## 2. Tokens (locked)
| Token | Hex | Use |
|---|---|---|
| ink | #0B0E1F | page background, text on orange and cream |
| ink-raised | #161B33 | cards and sheets |
| line | #343B5C | decorative dividers |
| control | #7F88AD | borders of inputs and options |
| salsa | #FF6D10 | primary action, prices, selected option |
| ribbon | #F6DFC0 | headings, order ticket |
| celery | #A3D912 | open status and savings only |
| text | #F4F1EA | body text |
| text-muted | #B9BDD0 | secondary text |
| error | #FF8A7A | errors, always with text |

- Text on salsa is always ink, never white.
- Display type: Big Shoulders, weight 800. Condensed poster lettering close to the logo. Body type: Archivo, 400, 500 and 700. Confirm ñ and accents. Self-host both; the text must not depend on Google at runtime.
- Sizes: 14, 16, 18, 22, 28, 40, 56 px. Body minimum 16 px.
- Spacing: 4, 8, 12, 16, 24, 32, 48, 72 px. Radius: 6 px for controls, 10 px for photos, 0 for the ticket, which has a notched bottom edge.
- Motion, two moments only: the option sheet rises (220 ms), and the order bar updates when an item is added (180 ms). Both off with `prefers-reduced-motion`.

## 3. Anti-Generic Rules (reject on sight)
- No gradients as decoration, glass effects, glow, emoji icons or default library components.
- No invented ratings, review counts, scarcity, delivery times or promotions.
- Logo is used exactly as supplied. Do not redraw, recolor or crop it.
- Engraved motifs (hat, horseshoe, boot, cactus) appear at low contrast in at most two places and never behind body text.
- Category layouts differ when content differs: combos are wide rows with a photo and contents; products use two columns; drinks use a compact list.
- Copy is short, warm and northern without parody. Example: "Arma tu pedido", "Ver mi pedido", "Mostrar en el local".

## 4. Required States for Every Screen
| Screen | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Menu | static HTML; reserved photo space | hidden category | photo placeholder with name | photo and price |
| Option sheet | n/a, data is local | nothing selected | names missing option | added to order |
| Order | restored after hydration | "Tu pedido está vacío" + "Ver menú" | explains removed or repriced items | lines and total |
| Delivery form | "Abriendo WhatsApp" | blank fields | message beside the field; copy fallback | "Termina de enviarlo en WhatsApp" |
| Dine-in ticket | n/a | returns to order | n/a | ticket and "Volver al pedido" |

Never say "Pedido enviado" or "Pedido confirmado": the app cannot know that.

## 5. Mobile and Accessibility
- Design at 390 px first. Check 360, 390, 768 and 1280 px. On desktop, menu left and order right.
- Header: logo, open status, order button. Category navigation sticks on scroll. A bottom bar shows item count and total when the order is not empty.
- Touch targets 44x44 px minimum.
- WCAG 2.2 AA: visible 3 px focus outline, full keyboard use, focus kept inside open sheets and returned on close, labels on every field, no information by color alone. Verify contrast.
- Spice level is a labeled choice from 1 to 5 with one chile per level, not a slider.

## 6. Visual References
| Reference | Take | Leave |
|---|---|---|
| Pizza Delight | dark cover, large condensed headline, category icons | ratings, discount banner, profile |
| Burger House | black background, food as the protagonist, price contrast | social icons over content, language switch |
| Brew & Bliss | clear order of cover, categories and products | rewards, notifications |
| Coffee detail screen | large photo, options as buttons, quantity and action together | favorites, rating |
| Client logo and menu | orange, cream, celery, ink outline, engraved motifs | gray background artwork behind text |

### Page order
1. Demo notice (demo only), header.
2. Cover: vertical wings photo, headline "Alitas con salsa de verdad, a tu manera", actions "Arma tu pedido" and "Ver combos".
3. Sauce of the month.
4. Combos, starting with La Cuadrilla: "Ahorras $205".
5. Comida, papas, snacks, bebidas.
6. Location, hours, phone, Instagram, privacy link, illustrative image note.

### Photos
Source: the 24 approved photos in `reference/photos/`, named as in the `image` fields plus `portada`. Create AVIF or WebP versions in two widths. Keep the cover under 200 KB and product cards under 80 KB on mobile. Until they exist, use labeled neutral placeholders, never unrelated stock food. Reject an image with wrong quantities, invented text or food unlike the real dish.

## 7. Verification
After each screen, use the visual-verify skill: capture its key states at 390 px and 1280 px, compare with this document and fix differences before marking the task complete.
