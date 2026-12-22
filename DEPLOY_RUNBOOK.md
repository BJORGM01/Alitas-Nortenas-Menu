# Alitas Norteñas Digital Menu: Deployment Runbook

## Environments
- Local: `.env.local` (gitignored).
- Preview: Vercel preview, demo mode.
- Proposal: Vercel production URL (`*.vercel.app`), demo mode, Hobby plan.
- Live: after payment only, on Vercel Pro or another host, active mode.

## Environment Variables
| Name | Where | Proposal | Live |
|---|---|---|---|
| PUBLIC_APP_MODE | host settings | demo | active |
| PUBLIC_DEMO_WHATSAPP | host settings | builder's number, 52 + 10 digits | remove |
| PUBLIC_SITE_URL | host settings | final vercel.app URL | live URL |

These are public settings, not secrets. A change needs a new deploy.

## First Deploy (proposal)
1. Confirm Phase 5 passed.
2. Push to a private GitHub repo and import it in Vercel. The user signs in and creates accounts personally. For a manual upload use the ZIP made with `git archive` (never the working folder: it holds `.env.local` and `dist/`).
3. Choose a project name such as `alitas-nortenas`; use the address Vercel actually assigns.
4. Set variables for production and preview, then deploy.
5. Migrations and DNS: not applicable for the proposal.
6. Smoke test:
   - Demo notice and `noindex` are present.
   - A dine-in ticket shows the right total.
   - A delivery order opens the restaurant's WhatsApp, with no demo mark, while `demoToBusiness` is true. Do not press send before the visit.
   - Security headers are present.
7. Give the user the final URL. They make a static QR in InDesign and scan it before printing. The QR itself does not expire, but it stops working if the URL changes or the site is paused.

Share this URL only with the owner. Do not post it or place its QR in the restaurant before activation.

## Sales Visit
- Bring the demo open on a phone, one printed demo QR and screenshots in case there is no signal.
- Confirm they are open that Saturday; avoid the busiest hours.
- Show in this order: sauce of the month, La Cuadrilla saving $205, a complete order, the message arriving.
- Say clearly that photos are illustrative and will be replaced with real ones.
- Ask: WhatsApp number, hours, pieces per order, sauce choice for papas, delivery area, privacy contact.

## Activation After Payment
The Vercel Hobby plan is limited to personal or non-commercial use, so change hosting before going live.

| Option | Address | QR |
|---|---|---|
| Vercel Pro, same project | the vercel.app URL can stay | the demo QR keeps working |
| Own domain | new address | print a final QR for the domain |
| Another host | new address | print a final QR |

1. Verify the current price and terms of the chosen plan.
2. Record the owner's confirmations and set the verification fields in `src/config/business.ts`.
3. Complete the privacy notice with the owner's details. Recommend that they have it reviewed.
4. Change plan or host, add the domain, and follow the DNS records shown by the provider.
5. Set active mode and the live URL, deploy, and repeat the smoke test with the business number.
6. Send one real test order with the owner present.
7. Print table QRs only now, using the final address. Prefer an own domain: the QR then survives a future host change.

Tell the owner that activation may take from minutes to longer if a new domain is involved. Do not promise it will be instant.

## Monitoring and Analytics
- v1 has no error tracking or analytics, to avoid collecting visitor data. Check Vercel deploy status and test an order weekly.
- After the sale, turn on billing alerts in every paid service.

## Backups and Rollback
- Backup: private GitHub repo. There is no database.
- Rollback: promote the previous working deploy in the host dashboard.
- To take the proposal offline: remove the deployment or pause the project.

## Post-Launch Routine
- Weekly: open the QR, complete a test order, compare costs with the monthly fee.
- Sauce of the month: no monthly update needed. Customers ask for it by WhatsApp.
