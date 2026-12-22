# Alitas Norteñas Digital Menu: Testing Plan

## Strategy
- Unit: Vitest. Covers menu validation, prices, savings, required options, hours, saved orders, message encoding and the activation guard.
- E2E: Playwright at phone size in Chromium and WebKit. Covers the journeys below.
- Do NOT test in v1: library internals, snapshots, CSS details.
- Intercept the WhatsApp link in tests. Never open or send a real message.

## Critical Journeys (must have E2E)
1. Dine-in: Litro Norteño, boneless, Mango Habanero, spice 3, shown on ticket with total $160.
2. Delivery: De a Dos with two different portions plus Refresco. Message is complete and total is $460.
3. Missing sauce: item is not added; the missing choice is named and focused.
4. Reload: order remains; name and address do not.
5. Demo: notice visible, `noindex` present, message without demo mark, and the number follows `demoToBusiness`.
6. Active test build with fixture data: no notice, business fixture number, indexable.
7. WhatsApp failure: copy fallback and phone are visible.

Login and payment: not applicable for v1.

## Required Unit Cases
- Savings: 15, 45, 30 and 205.
- Hours in America/Mexico_City: Tuesday 18:59 closed, 19:00 open, 22:29 open, 22:30 closed; Wednesday 20:00 closed with Thursday as next opening; same results with the device in another timezone.
- Sauce of the month: always selectable, named "Salsa del mes" in the message; question text in demo and active. E2E: cancel, ask, confirm.
- Notes: `Sin apio & extra #1`, emoji and line break survive encoding.
- Saved order: corrupt JSON, wrong version, unknown item, quantity 0 and 21, wrong number of portions.
- Active build: fails separately for each missing confirmation.

## Verification Gates
- Every TASKS.md phase ends with its tests green before the checkpoint.
- Do not mock domain functions. Control only clock, storage and navigation.
- Flaky test: fix the cause, never add retries to hide it.

## Pre-Visit QA Checklist
- [ ] All unit and E2E tests pass.
- [ ] Lighthouse mobile: performance and accessibility >= 90 on menu and privacy pages.
- [ ] Android and iPhone: both order paths, using mobile data.
- [ ] Demo message opens the restaurant's WhatsApp. It has no demo mark. Send it only with the owner present.
- [ ] Keyboard-only pass and text at 200 percent zoom.
- [ ] Every price compared with the original menu images by a person.
- [ ] Every photo compared with the dish description.
- [ ] Three people complete an order without help in under 2 minutes.
