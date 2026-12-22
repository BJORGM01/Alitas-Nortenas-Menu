# Alitas Norteñas Digital Menu: Implementation Plan with Approval Checkpoints

Rules for Claude Code:
- Execute ONE phase at a time. At the end of each phase run the verification, show the results (tests, build output, screenshots), and STOP for explicit user approval before the next phase.
- Commit at every checkpoint with a descriptive message.
- If something in the spec is ambiguous, ask; do not guess.

Deadline: demo working on a phone by Friday 2026-12-25; sales visit Saturday 2026-12-26. If time runs short, cut Should features first. Never cut Phase 5.

## Phase 0: Setup (done, approved 2026-12-22)
- T-001 Initialize a git repo, Astro, React, TypeScript strict, Tailwind, linting. Verify: build passes.
- T-002 Configure Vitest and Playwright with one passing test each.
- T-003 Add the three variables from TECH_SPEC section 6 to `.env.example`, names only. Verify: missing mode falls back to demo.
- CHECKPOINT 0: user approves setup.

## Phase 1: Data and Rules (done, approved 2026-12-22)
- T-010 Copy `reference/menu.json` to `src/data/` and validate it with Zod. Verify: broken fixtures fail.
- T-011 Create business settings and the active-mode build guard. Verify: AC-14.
- T-012 Implement pricing, savings, options, hours, saved order and message functions. Verify: unit tests for AC-02 to AC-07, AC-09, AC-12, AC-15 and edge cases 1 to 5, 8 and 9.
- Auth: not applicable for v1.
- CHECKPOINT 1: user reviews prices and an example message.

## Phase 2: Core Loop (done, approved 2026-12-22)
- T-020 Menu by category with placeholders and prices.
- T-021 Option sheet, including two portions for De a Dos.
- T-022 Order review: edit, remove, quantity, notes, total, reload.
- T-023 Dine-in ticket.
- T-024 Delivery form, simplified privacy notice, WhatsApp link, copy fallback.
- T-025 Demo mode on every page. Verify: no demo path uses the restaurant's number for WhatsApp.
- Verify phase: core loop E2E passes for dine-in and delivery.
- CHECKPOINT 2: user tries it on their own phone (tests + screenshots).

## Phase 3: Secondary Features (done, approved 2026-12-22)
- T-030 Cover, sauce of the month and combo savings.
- T-031 Open status, location, hours and phone.
- T-032 `/privacidad` page, with owner details marked pending in demo.
- T-033 Open Graph preview.
- T-034 Not needed: the user makes the QR in InDesign.
- CHECKPOINT 3: user approves.

## Phase 4: UI Polish and States (built 2026-12-22, awaiting approval)
- T-040 Apply DESIGN.md to every screen.
- T-041 Optimize the 24 approved photos in `reference/photos/`; add illustrative image notes. Boneless, De a Dos and three fries photos were replaced on 2026-12-22 with corrected versions from the user.
- T-042 All states in DESIGN section 4, keyboard and screen reader labels, reduced motion.
- T-043 Performance pass. Verify: Lighthouse >= 90 on mobile.
- CHECKPOINT 4: user approves screenshots at 390 and 1280 px.

## Phase 5: Security Audit (MANDATORY) (audit CLEAR 2026-12-22, awaiting approval)
- T-050 Check: saved data validated; no unsafe HTML from notes; message encoded; phone number fixed by config, never by URL; no name or address in storage or logs; no secrets in code or git history; security headers; dependency audit; every package exists in npm.
- T-051 Run the security audit using the security-reviewer agent defined in `.claude/agents/`. Fix all critical and high findings and run it again.
- Not applicable: RLS, auth and rate limiting, because there is no database, login or endpoint.
- CHECKPOINT 5: user approves audit report. DEPLOY IS BLOCKED until this passes.

## Phase 6: Demo Deploy
- T-060 Preview deploy on Vercel in demo mode. Verify: smoke test in DEPLOY_RUNBOOK.md.
- T-061 Production demo URL, headers and `noindex`. Verify: Lighthouse and 2 real phones.
- T-062 Give the user the exact final demo URL for their InDesign QR. Verify: user scans the printed copy with 2 phones.
- CHECKPOINT 6: user approves the demo for the visit.

## Phase 7: Activation (only after payment)
- T-070 Get owner's confirmation: brand use, WhatsApp, hours, privacy details, menu questions in PRD section 7.
- T-071 Move to Vercel Pro or another host; connect domain if purchased.
- T-072 Set active mode, run all tests, send one real order with the owner present.
- T-073 If the address changed, give the user the new URL for a final InDesign QR.
- CHECKPOINT 7: owner and user confirm the live app.
