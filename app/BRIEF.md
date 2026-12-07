# Brief for screen tasks (shared by all feature agents)

## Goal
Implement the Figma "Studio Ledger" design as a working, mobile-first web app for a Thai lighting business
(Bank Studio = online shop, Luminos = lighting design & installation). The UI is Thai. Screens must be
**interactive and wired to the store** (no hard-coded figures except seed data), and look like the Figma frames.

## Stack & what already exists (read these first)
- `app/` — Vite + React 19 + TypeScript + react-router-dom 7. Plain CSS (NO Tailwind, no new UI libraries).
- `src/index.css` — design tokens (`--paper --sheet --sunk --rule --rule-strong --ink --ink-2 --ink-3 --on-ink --seal --moss --moss-tint --ochre --ochre-tint`) and type classes (`t-display-xl/l/m`, `t-title-client`, `t-figure-m/s`, `t-body-m/s`, `t-label-m/s`, `t-caption`, `t-overline`, `t-mono`, `t-mono-strong`, `c-ink-2/3`, `num`, `ellipsis`, `no-print`).
- `src/ui/kit.tsx` + `src/ui/ui.css` — shared components: `Seal, StatusMark, statusLabel, Tag, Button, LinkButton, IconButton, TopBar, PageHead, Screen, NavBar, Tabs, Segmented, Field, TextInput, NumberInput, Stepper, LedgerLine, Thumb, QuoteRow, ProductRow, PhotoPicker, PhotoTile, Sheet, toast, Empty`. Classes `card`, `card__head`, `ledger`, `row`, `note-bar(--ochre)`, `dashed-btn`, `ledger-total`.
- `src/ui/Icon.tsx` — `<Icon name="plus" size={22} />`; icon SVGs from Figma live in `src/assets/icons/`.
- `src/domain/types.ts` (model), `src/domain/calc.ts` (FIFO, sale profit, quote totals, doc numbers — tested), `src/domain/seed.ts` (demo data mirroring the Figma screens).
- `src/store/store.ts` — `useAppState()` / `useAppState(selector)` and `actions.*` (all mutations). `src/store/selectors.ts` — read helpers (`currentUser, canSeeCost, warehouses, productsOf, lotsOf, qtyOf, searchProducts, salesToday, salesMonth, dailyRows, warehouseStockValue, quoteByToken …`).
- `src/lib/format.ts` — `baht, bahtShort, money, signed, int, dateSlash, dateShort, dateTime, dateLong, time, monthLabel, fileToDataUrl`.
- `src/App.tsx` — all routes are already declared; each screen is a stub file in `src/features/<area>/`. Replace the stubs.
- Requirements (summarised): see the "Requirements" section of each task.

## Figma
File key `FddMmZntMSDTdW89UyZvPO`. Figma MCP sessionId `b28c4e12-9915-4150-aed3-fb5aa692cfd9` (pass it on every Figma tool call).
**Before any `get_design_context` call, invoke the Skill `figma:figma-design-to-code`** and follow it (pass `skillNames: "figma-design-to-code"`).
The returned code is React+Tailwind reference: translate it to our plain CSS + kit components; do not paste Tailwind classes.
The phone frames include a fake iOS status bar ("9:41", signal icons) — **do not implement the status bar**.
Icons: reuse `src/assets/icons/*` (identical exports). Any NEW asset a frame needs: download it with `curl -sfL -o app/src/assets/icons/<name>.svg <url>` and import it; never reference figma.com URLs at runtime.

## Rules
- Only create/edit files inside your own feature folder (listed in your task). You may add CSS files and small components there (e.g. `src/features/quotes/quotes.css`).
- Do NOT edit `src/ui/*`, `src/store/*`, `src/domain/*`, `src/lib/*`, `src/App.tsx`, `index.css`, or another area's folder. If you truly need a shared change, do without it locally and list it in your report.
- Other agents edit other folders at the same time: when type-checking, only fix errors in your files. Do not run `git` commands that change state (no commit/stash/checkout/reset).
- Owner vs staff (STK-12): staff must never see cost, profit or stock value — gate with `canSeeCost`.
- Money: use `baht()` / `money()` and `.num` for right-aligned figures. Thai copy, Buddhist-era dates via `format.ts`.
- Mobile first at 390px wide; must also look right on desktop (the shell centres a 560/720px column; the CRM board is full width).
- Accessibility: real `<button>`/`<a>`, labels on inputs, icon-only buttons get `aria-label`.

## Verify (required before reporting)
1. `cd app && npx tsc -p tsconfig.app.json --noEmit` — no errors in your files.
2. Start your own dev server on your assigned port: `cd app && (npx vite --port <PORT> --strictPort > /tmp/vite-<PORT>.log 2>&1 &)`.
3. Screenshot each of your screens and compare with the Figma screenshot of the same frame:
   `node app/scripts/shot.mjs http://localhost:<PORT> <path> /tmp/<name>.png owner 390 844` (use `staff` to check gating, `none` for public pages; width 1280 for desktop). Look at the PNG with the Read tool. Fix visible mismatches. The script prints page errors — there must be none.
4. Exercise the main interactions once with a small Playwright script (e.g. fill a form, click the primary button, check the result shows).
5. Kill your dev server when done.

## Report back
Files changed, what each screen does, any deviations from the Figma frame and why, any shared change you need, and verification results.
