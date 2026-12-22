# Alitas Norteñas Digital Menu: Technical Specification

## 1. Stack Decision Record
- Framework: Astro (static output) with React for interactive parts, TypeScript strict. Why: a mostly static menu loads with little JavaScript. Rejected: Next.js, because there is no login, server data or API.
- Styling: Tailwind CSS with the DESIGN.md tokens. No component library.
- Database/Backend: none. Menu and settings are versioned files.
- Auth: none. Payments: none in v1.
- Validation: Zod, at build time for menu/settings and at runtime for saved orders and forms.
- Hosting: Vercel Hobby for the sales proposal only (user decision, 2026-12-22). Vercel's terms limit Hobby to personal or non-commercial use, so the project must move to Vercel Pro or another host before operating for the client. A paid-client proposal may itself be read as commercial use; the user accepts that Vercel could pause it.
- Email: none. Storage: none. Monitoring: Vercel deploy status only in v1. Analytics: none in v1, so no visitor data is collected.
- Monthly cost at launch: 0 USD for the proposal. After the sale, Vercel Pro was listed at about 20 USD per month in August 2026; verify before quoting. A domain is billed separately.
- Constraints honored: budget under 20 USD per month before the sale, semi-technical maintainer, one restaurant.

Use current stable versions. Check each package in the npm registry and its official docs before installing, then commit the lockfile.

## 2. Architecture Overview
Astro builds static pages from `src/data/menu.json` and `src/config/business.ts`. One React order application handles options, order and handoff. The order is kept in localStorage. WhatsApp is opened through a `https://wa.me/` link; there is no WhatsApp API and no server.

## 3. File Structure
```
.
├── .claude/                     # reviewer agent and visual-verify skill
├── reference/                   # original logo, menus, delivery post, menu.json
├── public/
│   ├── images/                  # optimized product photos, logo, OG image
│   └── fonts/
├── src/
│   ├── config/business.ts       # name, address, hours, phones, verification flags
│   ├── config/mode.ts           # reads PUBLIC_APP_MODE
│   ├── data/menu.json           # copied from reference/menu.json
│   ├── domain/                  # pure logic: schema, pricing, order, hours, message
│   ├── components/              # Astro static sections
│   ├── components/order/        # React order application
│   ├── layouts/Base.astro
│   ├── pages/index.astro
│   ├── pages/privacidad.astro
│   └── styles/global.css
├── tests/unit/
├── tests/e2e/
└── vercel.json
```

## 4. API Contracts
No HTTP endpoints in v1. Internal contracts:

- `comboSavings(combo, products): number`. Throws if a productId does not exist.
- `orderTotal(order, menu): number`. Integer pesos, always from menu prices, never from saved prices.
- `validateLine(line, menu): { ok: true } | { ok: false, missing: string[] }`.
- `getOpenStatus(now: Date, hours): { open: boolean, nextOpening: Date }`. Uses America/Mexico_City.
- `buildWhatsAppUrl(message, phone): string`. `https://wa.me/<52 + 10 digits>?text=<encodeURIComponent(message)>`.
- `buildOrderMessage(order, menu, customer): string`. Example:

```
*Pedido a domicilio*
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
Referencia: portón negro
```

## 5. DO NOT CHANGE
Locked without explicit user approval:
- Menu names, prices and combo contents.
- Order schema in DATA_MODEL.md.
- No database, login, payment or API.
- Demo orders go to the restaurant's number only with `demoToBusiness: true` (approved by the user, 2026-12-22). Messages carry no demo mark (user decision).
- Name and address are never persisted, logged or sent to any service other than the WhatsApp link the customer opens.
- Colors and typography in DESIGN.md.

## 6. External Services and Environment Variables
| Service | Purpose | Env vars (names only) |
|---|---|---|
| Vercel | Hosting | none |
| GitHub (private repo) | Source and automatic deploys | none |
| WhatsApp link | Order handoff | PUBLIC_DEMO_WHATSAPP |
| App | Mode: `demo` or `active` | PUBLIC_APP_MODE |
| App | Canonical URL for link previews | PUBLIC_SITE_URL |

`PUBLIC_` values are visible in the website code. None is a secret. The builder's demo number will be visible to anyone with the link, so use a number they are comfortable sharing. A missing or unknown mode falls back to `demo`.

## 7. Build Order
Setup, data and rules, core loop, secondary features, visual polish, security audit, deploy. Matches TASKS.md.

## 8. Security Headers
Set in `vercel.json`: Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, Referrer-Policy `no-referrer`, Permissions-Policy denying camera, microphone and geolocation, and `frame-ancestors 'none'`. Check the Astro docs for its current CSP support; prefer hashes over `unsafe-inline`. Do not block the site in robots.txt while in demo mode, because crawlers must be able to read `noindex`.
