# Alitas Norteñas Digital Menu

Static mobile web menu that builds an order and hands it off by WhatsApp or on screen. It starts as a sales demo.

## Commands
Define these in Phase 0 and keep them current:
- dev: `npm run dev`
- unit tests: `npm test -- --run`
- E2E tests: `npm run test:e2e`
- type check and lint: `npm run check`, `npm run lint`
- build: `npm run build` (the E2E command builds by itself, with a fictional WhatsApp number)
- migrate: not applicable, there is no database

## Architecture
- Astro static pages, one React order application, TypeScript, Tailwind. No backend.
- Menu: `src/data/menu.json`. Business settings: `src/config/business.ts`.
- Pure rules (prices, hours, message): `src/domain/`.
- Contracts: TECH_SPEC.md. Data: DATA_MODEL.md. Look: DESIGN.md. Scope: PRD.md.

## Rules
- Follow TASKS.md phase by phase; stop at every CHECKPOINT for user approval.
- Never modify anything listed under DO NOT CHANGE in TECH_SPEC.md.
- Do not build anything in PRD section 4.
- Demo orders reach the restaurant only while `demoToBusiness` is true in `src/config/business.ts` (user decision, 2026-12-22, for the sales visit). Messages carry no demo mark, so staff cannot tell a test from a real order: never send one in tests. Unknown mode means demo.
- Never save or log a customer's name or address.
- Never commit secrets. Never read or print `.env` values.
- Never invent prices, piece counts, ratings, promotions or business facts. Ask or mark as pending.
- Write tests per TESTING.md and run them before marking any task complete.
- Check package names and current docs before installing.
- Interface text is in Mexican Spanish. Talk to the user in Spanish, using "tú".
- The user is semi-technical and does not code: explain results in plain language and show screenshots.

## Common Edits
- Price: change `price` in `src/data/menu.json`; savings update automatically.
- Sauce of the month: nothing to update. The app never names it; customers ask by WhatsApp or in person.
