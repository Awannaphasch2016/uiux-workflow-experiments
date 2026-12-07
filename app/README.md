# Studio Ledger — Bank Studio / Luminos

Mobile-first web app built from the Figma file **Redesign — Studio Ledger**
(stock, quotations, site survey & installation, CRM concept) and the NISIA Studio
requirements summary (STK, QTN, SRV, NFR).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # business-rule tests (FIFO, fees/profit, VAT/WHT, numbering)
npm run build
```

Demo accounts: owner `banky.owner` / `ledger2569`, staff `staff` / `staff2569`.
Staff cannot see cost, profit or stock value (STK-12).

## Structure

| Path | What |
|---|---|
| `src/index.css` | Design tokens and type styles from the Figma foundations |
| `src/ui/` | Shared components (StatusMark, QuoteRow, ProductRow, LedgerLine, NavBar…) and Figma icons |
| `src/domain/` | Types, business rules (`calc.ts`, tested) and demo seed data |
| `src/store/` | Client store (`actions`) persisted to `localStorage`, read helpers |
| `src/features/stock` | Phase 1: login, dashboard, products, lots, sales, scan, QR labels, reports, CSV import |
| `src/features/quotes` | Phase 2: quotation list/editor/summary, customer link page, slip status |
| `src/features/service` | Phase 3: site survey, survey → quote/job, job sheet, close job + stock cut |
| `src/features/crm` | Phase 5.1 concept: CRM workflow board |

## Prototype limits

Data lives in the browser (`localStorage`), so it is per device: the customer link
(`/q/:token`) and the slip it uploads are only visible in the same browser. A shared
backend (database, auth, file storage) is the next step before real use.

## Deploy

Vercel project `studio-ledger-fermat` (root directory `app`, Vite preset, SPA
rewrite in `vercel.json`). Pushes to the production branch deploy automatically;
`npx vercel deploy --prod` from the repository root also works.
