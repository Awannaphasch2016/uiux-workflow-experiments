# Domain layer (the "server" of the static SPA)

Pure TypeScript, no React. Everything the SRS (v2.3) enforces on a server lives here: permissions, numbering, FIFO, money, status
derivation, audit. Screens never touch `localStorage` or mutate data directly.

* Import from `src/domain` (index) – e.g. `import { listProducts, createAndConfirmOrder, fmtBaht } from '../domain'`.
* React bindings: `src/state/db.ts` (`useDB`, `run`, `useSession`, `resetDemo`).
* Thai messages are the exact SRS strings; every business failure is a `DomainError`.

## 1. How the UI calls it

```tsx
import { useDB, useSession, run } from '../state/db';
import { listProducts, createAndConfirmOrder, DomainError } from '../domain';

function Products() {
  const db = useDB();                       // immutable snapshot, re-renders after every run()
  const { ctx } = useSession();             // { user, warehouse } or null (signed out / no warehouse chosen)
  if (!ctx) return null;
  const page = listProducts(db, ctx, { q: '', offset: 0 });   // READ: call domain functions with (db, ctx, ...)
  ...
}

// WRITE: always through run(); it is atomic, persists, notifies, returns the result.
try {
  const order = run((db) => createAndConfirmOrder(db, ctx, input, { confirmZeroPrice }));
} catch (e) {
  if (e instanceof DomainError) {
    e.message;      // exact Thai text, show it
    e.code;         // 'VALIDATION' | 'FORBIDDEN' | 'NOT_FOUND' | 'UNAUTHENTICATED' | 'BLOCKED' | 'CONFIRM' | 'INSUFFICIENT_STOCK' | 'CONFLICT' | 'STATE' | 'RATE_LIMIT'
    e.field;        // field path for inline error, e.g. 'lines[0].qty', 'customer.taxId'
    e.fields;       // all field errors (issueQuotation lists every failed check here)
    e.shortages;    // INSUFFICIENT_STOCK: [{ name, unit, available, required, message: 'คงเหลือ 9 ชิ้น' }]
  }
}
```

Rules of thumb

* **Reads** `(db, ctx, ...)` are plain functions – safe to call in render (wrap in `useMemo([db, ctx, ...])` if heavy).
* **Writes** are the functions marked *(mutating)* below; call them only inside `run((db) => ...)`. They throw `DomainError`
  and then nothing is changed (atomic).
* `code === 'CONFIRM'` means "ask the user, then call again with the confirmation flag" (`confirmZeroPrice` for orders → message
  "ราคา 0 บาท ยืนยัน?"; `confirmFree` for quotation lines → "ให้ฟรี?"; `confirmAgain` for survey conversion).
* `FORBIDDEN` → show the 403 page "คุณไม่มีสิทธิ์เข้าถึงหน้านี้" with a Home button. `NOT_FOUND` → the 404 page "ไม่พบข้อมูล".
  `UNAUTHENTICATED` → redirect to sign-in.
* **Objects you hold are snapshots.** After any `run()` re-read from the new `db` (`getOrder(db, ctx, id)`); never keep
  `db.xyz` objects across actions.
* Two actions **return a result instead of throwing** because their failure counters must be saved: `signIn` (returns
  `{ ok:false, message, locked }`) and `uploadSlip` (returns `{ ok:false, code, message }`). Use `useSession().signInWith`.
* Business dates are `'YYYY-MM-DD'` strings (Asia/Bangkok). Show them with `fmtDateBE`. Instants are ISO strings; show with
  `fmtDateTimeBE`. Money is a `number` with 2 decimals; show with `fmtBaht(n)` → "฿31,800.00" or `fmtNum(n)` → "31,800.00".
* **Staff never get cost fields.** Role-aware views omit them: `unitCost`, `costPending`, `cost`, `cogs`, `profit`, `feeKept`, stock value,
  write-off value. Check with `'cogs' in view` (key absent for Staff), or use `can(user, 'P11')`.
* "Today" = `today(db)` and honours `db.clockOverride` (test clock, e.g. `setClock(db, '2026-12-07', '10:00')`).
  The seed leaves it `null` (real time). The seed data is dated around 07/12/2569.

Ctx: `{ user: User, warehouse: 'BS' | 'LM' }`. Warehouse names: `WAREHOUSE_NAME` (`BS` = Bank Studio, `LM` = Luminos).

## 2. Seed / demo accounts

`createSeedDB()` → accounts `admin1` (Admin, both), `staff_bs`, `staff_lm`, `staff_both`; password `demo1234` for all, no forced change.
Contents: FX-CAT-BS (12 products, lot of 20 each), FX-MONTH (Nov 2569 orders O1–O4, return R1, write-off W1, cost-pending lot),
December orders (3, 4, 7 Dec), FX-CAT-LM + FX-JOB (quotation QT-LM-V-2569-0001 DEPOSIT_PAID, WO-LM-2569-0001 scheduled 10/12/2569),
FX-QT-VAT (QT-LM-V-2569-0002 ISSUED with a 10,000 slip waiting), FX-QT-BS (QT-BS-V-2569-0001 DEPOSIT_PAID), FX-SURVEY-1
(SV-LM-2569-0001 DRAFT with 6 photos), one draft order, one cost-pending lot. `createEmptyDB()` = accounts + settings only.
Fixture builders for tests: `fixtures.ts` (`fxCatBS`, `fxMonth`, `fxJob`, ... `withClock`).

## 3. State layer (`src/state/db.ts`)

| Export | What |
|---|---|
| `useDB(): DB` | Current immutable DB snapshot (useSyncExternalStore). Loads `localStorage['bsl-db-v1']`, seeds when absent. |
| `run<R>(fn: (db) => R): R` | Applies a domain action atomically, persists, notifies, returns result; rethrows `DomainError`; quota failure → DomainError, nothing committed. |
| `getDB()` / `subscribe(l)` | Non-React access. |
| `resetDemo()` | Re-seed and sign out. |
| `useSession(): SessionState` | `{ session, user, warehouse, warehouses, ctx, toast, mustChangePassword, signInWith(u,p), signOut(), chooseWarehouse(wh), dismissToast(), adoptEpoch(e) }`. Session in `localStorage['bsl-session-v1']`; validated on every DB change (14 days sliding, ended by deactivation/password change, auto-switch warehouse with toast "สลับไปคลัง {name}"). |
| `getSession()` / `setSession(s)` | Raw session store. |

## 4. API reference

Legend: **(m)** = mutating, call inside `run`. `ctx` always last-but-args as shown `(db, ctx, ...)`. SRS ids in brackets.

### 4.1 Common types, errors, helpers
| Function | Description |
|---|---|
| `DomainError(message, {code, field, fields, shortages})` | Error type. `MSG` holds shared texts (forbidden, notFound, password, locked, lastAdmin, neutralLink, retention, erased). |
| `fmtBaht(n)` / `fmtNum(n)` / `fmtThb(n)` / `fmtQty(n)` | "฿31,800.00" / "31,800.00" / "31,800.00 ฿" / quantity up to 2 decimals. [§6.1] |
| `round2(n)`, `mulQty(q,p)`, `mulPct(amount,pct)`, `sumMoney([..])`, `addMoney`, `subMoney`, `sumProducts([[q,p]..])`, `toSatang`, `fromSatang` | Integer-exact money maths, half-up to 2 decimals at every step. [§6.1, QTN-03] |
| `today(db)`, `nowIso(db)`, `bangkokDate(instant)`, `bangkokTime(instant)` | Bangkok business date/time; honour `clockOverride`. [NFR-13] |
| `fmtDateBE('2026-12-07')` → "07/12/2569"; `fmtDateTimeBE(iso)`; `fmtMonthBE('2026-11')`; `parseDateBE('07/12/2569')`; `monthKeyFromBE(2569, 11)` | BE formatting/parsing. [§8.4] |
| `addDays`, `diffDays`, `addYears`, `monthRange(month)`, `beYear(date)`, `isValidDate` | Date maths on date strings. |
| `normalizePhone(raw)`, `isValidTaxId(id13)`, `isHttpUrl(s)`, `MAX_PRICE`, `MAX_PAYMENT`, `MAX_QTY` | Validation helpers for forms. [§6.1] |
| `newId()`, `randomToken()`, `sha256Hex(s)` | UUID v4 (use for client-side photo/item ids), 192-bit token, SHA-256 (client demo hash, not argon2id). |
| `mutating(fn)` | Wraps an action so it runs on a clone and commits only on success (all exported actions already use it). |
| `makeCtx(db, userId, warehouse)` | Builds a `Ctx`. |
| `locateRecord(db, ctx, kind, id)` → `{warehouse, switchTo, toast}` | Deep link: other assigned warehouse → switch + toast; unassigned/missing → NOT_FOUND. [COM-02.3, COM-02.6] |

### 4.2 Accounts and sessions (COM-01)
| Function | Description |
|---|---|
| `signIn(db, username, password)` **(m)** → `{ok:true,user,mustChangePassword,session}` \| `{ok:false,message,locked}` | Case-insensitive username; 5 failures lock 15 min "บัญชีถูกล็อกชั่วคราว 15 นาที". Prefer `useSession().signInWith`. [COM-01.3] |
| `checkSession(db, session)` → `{status:'OK',user,warehouse,session,toast}` \| `{status:'EXPIRED'\|'INVALID'}` | 14-day sliding session, ended by epoch change/deactivation; warehouse removed → switch + toast. [COM-01.5/.6] |
| `changeOwnPassword(db, ctx, current, next)` **(m)** → `{sessionEpoch}` | Rule "รหัสผ่านอย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข"; ends other sessions (call `adoptEpoch`). [COM-01.2/.4] |
| `checkPassword(pw)` | Throws the password-rule DomainError. |
| `createUser(db, ctx, {displayName, username, role, warehouses, temporaryPassword})` **(m)** | Admin; must change password at first sign-in; ≤ 10 active. [COM-01.1, DEC-03] |
| `updateUser(db, ctx, id, {displayName?, role?, warehouses?})` **(m)** | Admin; last-admin guard "ต้องมีแอดมินอย่างน้อย 1 บัญชี". [COM-01.5] |
| `resetUserPassword(db, ctx, id, tempPw)` / `unlockUser` / `deactivateUser` / `reactivateUser` **(m)** | Admin account actions; deactivate has the last-admin guard. [COM-01.5/.6] |
| `listUsers(db, ctx)` → `UserView[]` | Admin; no password hashes. [P18] |

### 4.3 Permissions (§7, COM-02)
| Function | Description |
|---|---|
| `can(user, 'P1'..'P18', warehouse?)` | Boolean matrix check (Staff need the warehouse; P15/P17 need LM). Use to show/hide buttons. |
| `assertCan(db, ctx, perm, wh?)` | Server-style guard used inside every action: 401/403/404 as DomainError. |
| `userHasWarehouse(user, wh)`, `userWarehouses(user)`, `isAdmin(user)`, `canSeeCost(user)` | Helpers. |

### 4.4 Settings (COM-06, Admin)
| Function | Description |
|---|---|
| `getSettings(db, ctx)` | Copy of settings (business, channels, units, system). |
| `updateBusinessSettings(db, ctx, wh, patch)` **(m)** | Issuer name, 13-digit tax ID (checksum), address, phone, logos (PNG ≤ 2 MB), bank text ≤ 500, terms ≤ 2,000, validity days 1–180, privacy notice ≤ 2,000. Audited. [COM-06] |
| `updateSystemSettings(db, ctx, {ownerRecoveryPhone?, ownerRecoveryEmail?})` **(m)** | Owner recovery contact. [COM-01.7] |
| `listEnabledChannels(db, ctx)` | Channels on in the current warehouse (for new orders; prefill fee from `defaultFeePct`). |
| `addChannel` / `updateChannel(id, input)` / `deleteChannel(id)` **(m)** | Name 1–30 unique, fee 0–100, per-warehouse on/off; delete only if unused. [§6.2] |
| `listUnits(db)`, `addUnit(db,ctx,{name,decimals})`, `setUnitDecimals`, `deleteUnit` **(m)** | Units; flag fixed once a product uses it; delete only if unused. |

### 4.5 Catalog (STK-02..06)
| Function | Description |
|---|---|
| `listGroups(db, ctx)` → `GroupView[]` | Brands (BS) / categories (LM) with `productCount`. |
| `createGroup(db, ctx, name)` / `renameGroup(id, name)` / `deleteGroup(id)` **(m)** | Admin; unique per warehouse, case-insensitive; delete blocked "ย้ายสินค้าทั้งหมด (รวมที่เก็บแล้ว) ไปกลุ่มอื่นก่อน". [STK-02] |
| `listProducts(db, ctx, {groupId?, q?, offset?, limit=50, includeArchived?})` → `{items,total,hasMore}` | S-04 list, name A→Z, 50/page ("โหลดเพิ่ม" = next offset). `ProductView`: id, name, sku, groupName, unit, listPrice, image, archived, onHand, hasMovements. [STK-03.1] |
| `getProductDetail(db, ctx, id)` → `{product, lots, movements}` | Product page: lots with remaining (cost only for Admin: `unitCost`/`costPending`), last 50 movements. NOT_FOUND outside own warehouses. [STK-03.2] |
| `getProduct(db, ctx, id)` | One `ProductView`. |
| `createProduct(db, ctx, {groupId,name,sku,unit,listPrice,image?})` / `updateProduct(id, input)` **(m)** | Admin; SKU unique per warehouse (case-insens.), unit locked after first movement. [STK-03.3, §6.2] |
| `archiveProduct(id)` → `{product, warning}` / `restoreProduct(id)` / `deleteProduct(id)` **(m)** | Archive warns "ยังมีสต็อก {qty}"; delete only without movements. [STK-03.3] |
| `searchProducts(db, ctx, text)` → `{items, scan?, emptyMessage}` | Name/SKU/group substring, archived excluded; "ไม่พบสินค้า"; `NSTK:` payload → scan result. [STK-04] |
| `resolveScan(db, ctx, payload)` → `{ok:true,product}` \| `{ok:false, code, message, switchTo?}` | F-02: "ไม่พบสินค้าจาก QR นี้" (no warehouse named), "สินค้านี้อยู่คลัง {name}" + switch, "สินค้านี้ถูกเก็บแล้ว". [STK-06] |
| `buildScanPayload(wh, productId)` / `parseScanPayload(text)` | `NSTK:{warehouse}:{id}`. [STK-05.1] |
| `planLabels(copies 1–240, startPosition 1–24)` → `{pages, pageCount}` | A4 3×8 sheet slots filled left→right, top→bottom. [STK-05.2] |
| `addProductToLines(lines, productId, qty=1)` | Order editor helper: existing product → +qty on the same line. [STK-09.1, STK-06] |

### 4.6 Lots, receiving, adjustments (STK-07, STK-08, STK-15)
| Function | Description |
|---|---|
| `receiveLot(db, ctx, {productId, qty, receivedDate?, note?, unitCost?})` **(m)** → `LotView` | Admin/Staff; Staff cost ignored; archived blocked "กู้คืนสินค้าก่อน"; qty per unit rules; date ≤ today. RECEIVE movement. [STK-07] |
| `setLotCost(db, ctx, lotId, unitCost, reason?)` **(m)** | Admin; reason required when correcting an existing cost; re-prices history. [STK-07.3, P5] |
| `correctLotQty(db, ctx, lotId, newQtyReceived, reason)` **(m)** | Admin; LOT_CORRECTION; below consumed → "ไม่สามารถลดต่ำกว่าจำนวนที่ใช้ไปแล้ว ({n})". [STK-07.5] |
| `correctLotDate(db, ctx, lotId, date)` **(m)** | Admin; only while nothing allocated: "ล็อตถูกใช้แล้ว แก้วันที่ไม่ได้". [STK-07.6] |
| `listLotsAwaitingCost(db, ctx)` → `LotView[]` | "ล็อตที่รอใส่ต้นทุน", oldest first (Admin). [STK-07.2, S-07] |
| `adjustOut(db, ctx, {productId, qty, reasonCode, reasonText?, date?})` **(m)** | Admin; FIFO; blocked if negative ("คงเหลือ {n} {unit}"); OTHER needs text; date ≤ today. [STK-15] |
| `adjustIn(db, ctx, {..., unitCost?, costPending?})` **(m)** | Admin; creates ADJUST_IN lot dated the adjustment date; cost required unless `costPending`; archived blocked. [STK-15] |
| `listAdjustments(db, ctx, {productId?, from?, to?})` | Adjustment history with write-off value. |
| `onHand(db, productId)`, `fifoLots`, `allocateFifo(db, productId, qty)`, `allocsCost`, `movementCost` | Stock/FIFO primitives (read-only). [STK-08] |
| `ADJUST_REASON_LABEL` | Thai labels of reason codes. |

### 4.7 Orders, returns, void (STK-09, STK-14, STK-16)
| Function | Description |
|---|---|
| `saveOrderDraft(db, ctx, {id?, channelId, feePct?, externalRef?, orderDate?, lines:[{productId, qty, unitPrice?}]})` **(m)** → `OrderView` | Create/update DRAFT (no stock effect). Staff own drafts, Admin any. Date never future, Staff ≤ 7 days "ย้อนหลังได้ไม่เกิน 7 วัน". |
| `confirmOrder(db, ctx, id, {confirmZeroPrice?})` **(m)** | Checks stock, FIFO, SALE movements, number `SO-{BIZ}-{BE}-{6}`; duplicate ref "เลขออเดอร์นี้บันทึกแล้วใน {SO}"; archived blocked; idempotent. [STK-09] |
| `createAndConfirmOrder(db, ctx, input, {confirmZeroPrice?})` **(m)** | Save + confirm in one transaction (nothing saved on failure). `input.idempotencyKey` makes retries return the first order. [STK-09, F-03] |
| `deleteOrderDraft(db, ctx, id)` **(m)** | Delete a draft. |
| `voidOrder(db, ctx, id, reason)` **(m)** | Admin; REVERSAL movements; blocked with returns "มีการคืนสินค้าแล้ว ใช้การคืนสินค้าแทน". [STK-16] |
| `recordReturn(db, ctx, {orderId, lines:[{lineId, qty, disposition:'RESTOCK'\|'WRITE_OFF'}], feeKept?, reason?})` **(m)** | Returns to source lots (latest first) or write-off; fee reversal capped; feeKept Admin only. [STK-14] |
| `setReturnFeeKept(db, ctx, returnId, feeKept)` **(m)** | Admin, once, on a Staff return. [STK-14.4] |
| `listOrders(db, ctx, {from?,to?,channelId?,status?,q?,offset?,limit?})` | S-08 rows (number or null="ร่าง", date, channel, itemsCount, gross, status). [§8.3] |
| `getOrder(db, ctx, id)` → `OrderView` | Lines, gross/fee/net, returns; Admin extra: `cogs`, `profit`, `profitAfterReturns`, `costPending`, per-line `cost`. |
| `computeOrder(db, order)`, `lineAmount` | Calculation primitives. |

### 4.8 Reports (STK-10, STK-11, COM-05)
| Function | Description |
|---|---|
| `getMoneyReport(db, ctx, {kind:'day',date} \| {kind:'month',month:'2026-11'})` → `MoneyReport` | Admin. `rows` (ORDER, RETURN, VOID, WRITE_OFF, JOB, JOB_REOPEN: gross, fee, net, cogs, writeOff, profit, costPending) and `totals` (gross, fee, net, cogs, writeOff, profit (null = "—"), excludedRevenue/excludedCount/`excludedText` "รายได้ที่ไม่รวมในกำไร {amount} ({n} รายการ)", `notIncludedText`, ordersCount, voidsCount, job). [STK-10, DEC-51] |
| `exportReportCsv(db, ctx, period)` / `reportToCsv(report)` | CSV string, UTF-8 BOM, totals row. [STK-10.6] |
| `getQuantitySummary(db, ctx, period)` | Admin+Staff: ordersCount, voidsCount, units per product net of returns/voids, no money. [STK-10.7] |
| `getStockValue(db, ctx)` | Admin: `total`, `byGroup`, `pending {lotCount, qty, message "ยังไม่มีต้นทุน: {n} ล็อต, {qty} หน่วย", lots}`. [STK-11] |
| `getHomeTiles(db, ctx)` | Admin: orders, gross, netProfit, excludedText, slipsToVerify, lotsAwaitingCost, workOrdersToday (LM). Staff: orders, unitsSold. Plus `quickActions`. [COM-05] |

### 4.9 Import (STK-13, Admin; CSV only)
| Function | Description |
|---|---|
| `importTemplateCsv()` / `IMPORT_HEADER` | Template: group,name,sku,unit,price,quantity,unit_cost. |
| `previewImport(db, ctx, csvText)` → `{valid, error, exists, rows, errors}` | Validates; bad header/size → "ไฟล์ไม่ถูกต้อง: {reason}" (F-05). Duplicate SKUs in file = all errors; existing SKU = exists. |
| `commitImport(db, ctx, csvText)` **(m)** → `{imported, openingLots, costPendingLots, groupsCreated, resultCsv}` | Imports valid rows in one transaction (OPENING lots dated today). `resultCsv` lists non-imported rows (`error: {reason}` / `exists`). |
| `parseCsv(text)` | RFC-4180 parser. |

### 4.10 Quotations (QTN-01..13, Admin)
| Function | Description |
|---|---|
| `createQuotation(db, ctx, {vatType, customer?, whtOn?, deposit?, validityDays?, internalNote?})` **(m)** → `QuotationView` | New DRAFT in the current warehouse. Validity default from settings. [QTN-13] |
| `updateQuotationDraft(db, ctx, id, patch)` **(m)** | Customer, VAT type (only before first issue), WHT, deposit, validity, internal note. Changing customer type resets WHT default (juristic = on). [QTN-02, DEC-16] |
| `addQuotationLine(db, ctx, id, 'products'\|'installation', {productId? \| name,unit, qty?, unitPrice?, discount?})` / `updateQuotationLine(id, part, lineId, patch, {confirmFree?})` / `removeQuotationLine` **(m)** | Catalog lines snapshot name/unit/price/image. Free-text units from Units list. Price 0 on a flagged line → CONFIRM "ให้ฟรี?". ≤ 200 lines/part. [QTN-04, SRV-03] |
| `deleteQuotationDraft(db, ctx, id)` **(m)** | Delete a never-issued draft. |
| `validateForIssue(db, wh, revision)` → `FieldError[]` | Dry run of the issue checks. |
| `issueQuotation(db, ctx, id)` **(m)** | Issue draft or draft revision: checks (issuer "กรุณาตั้งค่าข้อมูลผู้ออกเอกสาร", lines, "ต้องใส่ราคา", customer, tax ID, discount, deposit < payable, payable > 0, "ยอดต่อรายการเกิน 9,999,999.99") all in `error.fields`; number `QT-{BIZ}-{V\|N}-{BE}-{4}`; link token; validUntil = date + days. [QTN-13, QTN-12.3] |
| `reviseQuotation(db, ctx, id)` / `discardDraftRevision(db, ctx, id)` **(m)** | Draft revision R{n+1}; blocked if WO completed "งานปิดแล้ว ต้องเปิดงานใหม่ก่อนแก้ไข"; one draft at a time. [QTN-12] |
| `cancelQuotation(db, ctx, id, reason)` **(m)** / `describeCancel(db, ctx, id)` | Cancel (blocked "ยกเลิกใบงาน {WO} ก่อน"); dialog text "มียอดชำระ {amount} ต้องคืนเงินนอกระบบ". [QTN-10.3/.4] |
| `addRefundNote(db, ctx, id, {date?, amount, text})` / `voidRefundNote(db, ctx, id, noteId)` **(m)** | Refund notes ≤ refund due; banner `refundText` "ต้องคืนเงิน {x}". [DEC-54] |
| `regenerateQuotationToken(db, ctx, id)` **(m)** | Revoke old link, new token. [QTN-05.6] |
| `listQuotations(db, ctx, {status?,vatType?,from?,to?,q?,offset?,limit?})` | S-13 rows (displayNumber, customerName, issueDate, payable, status, refundDue). |
| `getQuotation(db, ctx, id)` → `QuotationView` | Everything for the editor: `current`, `draft`, `revisions`, totals, `status`, `actions` (offered buttons + `blockedReasons`), `payments`, `refundText`, `overpaidText` "ชำระเกิน {x}", `customerLinkPath` (`/q/{token}`), `workOrder`, `warnings`. |
| `computeTotals(rev)`, `qLineAmount(line)`, `quotationStatus(db, q)`, `defaultWht(type)` | Calculation/status primitives (status derived on every read, EXPIRED from 00:00 the day after valid-until). [QTN-03, QTN-10] |
| `suggestBsSaleOrder(db, ctx, id)` | BS quotation → suggested Direct order lines at pre-VAT net unit price, reference `{QT}/{n}`. [DEC-46/55] |

### 4.11 Payments and customer link (QTN-05, QTN-06, QTN-11)
| Function | Description |
|---|---|
| `getCustomerLinkView(db, token)` → `NOT_FOUND` \| `CANCELLED` \| `ACTIVE`/`EXPIRED` view | Anonymous S-15 read model: issuer, number/revision/notice "ปรับปรุงครั้งที่ {n} เมื่อ {date}", customer (no email), both parts with images, totals, terms, bank text, slips (amount/time/status text, no images), `canUpload`, `pdfFileName`, privacy notice. Neutral page "ไม่พบเอกสาร หรือ ลิงก์หมดอายุ" for unknown AND revoked tokens. [QTN-05.4/.5] |
| `validateSlipFile({name,mime,size})` → message \| null | On-device check; message "ไฟล์ต้องเป็น JPG, PNG, HEIC หรือ PDF ไม่เกิน 10 MB". Not counted as an attempt. [F-07] |
| `uploadSlip(db, {token, file:{name,mime,size,dataUrl}, amount, note?})` **(m)** → `{ok:true,payment,message "ได้รับสลิปแล้ว รอร้านตรวจสอบ"}` \| `{ok:false, code, message}` | Customer upload: rate limit 5 / 10 min "ส่งบ่อยเกินไป กรุณารอ 10 นาที", duplicate "สลิปนี้ถูกส่งแล้ว", cap "ส่งสลิปได้สูงสุด 10 ใบ กรุณาติดต่อร้าน", closed/revoked F-18 "ไม่สามารถส่งสลิปได้ สถานะใบเสนอราคาเปลี่ยนแล้ว". [QTN-06, DEC-59] |
| `listSlipsToVerify(db, ctx)` | "สลิปรอตรวจ" rows, oldest first; `.length` = Home badge. [QTN-11.1] |
| `getPaymentReview(db, ctx, paymentId)` | Slip image, claimed amount, quotation total, confirmed so far, balance. [QTN-11.2] |
| `confirmPayment(db, ctx, paymentId, amount?)` / `rejectPayment(paymentId, reason)` **(m)** → `{payment, quotation, warning}` | Decide a slip (DEC-45 state rules). [QTN-11.3/.4] |
| `recordPayment(db, ctx, quotationId, {method:'TRANSFER'\|'CASH'\|'OTHER', amount, date?, file?, note?})` **(m)** | Admin-entered payment, CONFIRMED immediately ("ร้านบันทึกการชำระ"). [QTN-11.5, DEC-43] |
| `reversePaymentDecision(db, ctx, paymentId, reason)` **(m)** | Confirm/reject → SUBMITTED (Admin entry → VOIDED); `warning` "มีใบงาน {WO} แล้ว". [QTN-11.6] |

### 4.12 Surveys (SRV-01..03; Admin, Staff with LM)
| Function | Description |
|---|---|
| `createSurvey(db, ctx, {customerName, address, phone?, mapLink?, visitDate?, photos?, items?, tags?, notes?})` **(m)** → `SurveyView` | First server save: assigns `SV-LM-{BE}-{4}`, DRAFT. Photos ≤ 30 "สูงสุด 30 รูปต่อบันทึก"; pass client ids (`newId()`) for photos/items so `tags: [{photoId,itemId}]` can reference them. Items: `{productId}` or `{name, categoryId, unit}`. [SRV-01] |
| `saveSurvey(db, ctx, id, input, {autosave?})` **(m)** | Save whole document; omitted fields keep their value. `autosave: true` writes no audit entry. CONVERTED: Admin only, notes/photos/tags only. |
| `deleteSurvey(db, ctx, id)` **(m)** | DRAFT only; creator or Admin. |
| `listSurveys(db, ctx, {status?, q?, offset?, limit?})` / `getSurvey(db, ctx, id)` | S-16; `SurveyView` includes `totals` and flags `canEdit/canDelete/canConvert`. staff_bs → NOT_FOUND. |
| `surveyTotals(db, survey)` | `{byProduct, byCategory}` with labels like "LED strip 24V 20 เมตร"; units never mixed. [SRV-02] |
| `convertSurveyToQuotation(db, ctx, id, {vatType, confirmAgain?})` **(m)** → `QuotationView` | DRAFT LM quotation with flagged lines (ต้องใส่ราคา, ค่าติดตั้ง); second conversion needs confirmation "มีใบเสนอราคาจากบันทึกนี้แล้ว สร้างใหม่?". [SRV-03] |

### 4.13 Work orders (SRV-04..07)
| Function | Description |
|---|---|
| `createWorkOrderFromQuotation(db, ctx, quotationId, {appointmentDate, appointmentTime?, technicians?, method?, items?, ...})` **(m)** | Admin; quotation DEPOSIT_PAID/PAID or ISSUED with deposit 0; one open WO "มีใบงาน {WO} แล้ว"; items from the Products part; `WO-LM-{BE}-{4}`. [SRV-04.1, DEC-53] |
| `createWorkOrderFromSurvey(db, ctx, surveyId, {appointmentDate, ...})` **(m)** | WO without quotation (revenue 0); survey → CONVERTED. |
| `updateWorkOrder(db, ctx, id, input)` **(m)** | Edit while SCHEDULED; omitted optional fields keep values. |
| `syncWorkOrderFromQuotation(db, ctx, id)` **(m)** | "อัปเดตรายการจากใบเสนอราคา". View shows `revisionBanner` "ใบเสนอราคาแก้ไขเป็น R{n}". [SRV-04.3] |
| `completionPreview(db, ctx, id)` → `{shortages, draftRevisionWarning "ร่างแก้ไข R{n} จะถูกยกเลิก"}` | Before the "ปิดงาน" dialog. |
| `completeWorkOrder(db, ctx, id)` **(m)** | JOB_OUT FIFO, revenue snapshot (pre-VAT subtotals), discards draft revision; shortage → INSUFFICIENT_STOCK with `shortages`. [SRV-06] |
| `cancelWorkOrder(db, ctx, id, reason)` / `reopenWorkOrder(db, ctx, id, reason)` **(m)** | Cancel (SCHEDULED); reopen (REVERSAL movements + negative report rows today). [SRV-07] |
| `regenerateWorkOrderToken(db, ctx, id)` **(m)** | Revoke/regenerate technician link. [SRV-04.4] |
| `printDeliveryNote(db, ctx, id)` **(m)** → `DeliveryNoteView` | Assigns `DN-LM-{BE}-{4}` on first print; blocked on CANCELLED. [SRV-05] |
| `listWorkOrders(db, ctx, {status?,from?,to?,...})` / `getWorkOrder(db, ctx, id)` / `workOrdersOfQuotation(db, ctx, qid)` | S-17 (Admin; Staff with LM read-only). No prices anywhere. |
| `getTechnicianLinkView(db, token)` | Anonymous S-18 model (no prices, no technician names, `callHref` tel:, `cancelledMessage` "ใบงานนี้ถูกยกเลิก"); valid until 30 days after completion/cancel, else neutral NOT_FOUND. [SRV-04.4] |

### 4.14 Audit and PDPA (COM-04, COM-07)
| Function | Description |
|---|---|
| `listAudit(db, ctx, {from?,to?,userId?,entity?,action?,page?})` → `{items,total,page,pageSize:50}` | Admin; newest first; read-only. Every mutating action writes an entry (user/"system"/"customer link", time, entity, action, before/after of changed fields). Survey autosaves are not logged. [COM-04] |
| `eraseRecord(db, ctx, {kind:'quotation'\|'survey'\|'workOrder', id})` **(m)** | Replaces personal fields with "ลบตามคำขอ", deletes slips/photos, revokes links, redacts earlier audit values; blocked with "ต้องเก็บไว้ตามระยะเวลาทางบัญชี". [COM-07.2] |
| `eraseCustomer(db, ctx, {phone?, name?})` **(m)** → `{erased, blocked:[{kind,id,number,reason}]}` | Customer-wide by normalised phone or exact name. [COM-07.2/.4] |
| `retentionBlock(db, kind, id)` | Reason string or null. |

## 5. Not implemented / simplified
XLSX import (CSV only); PDF generation and QR rendering (UI: use the `pdfFileName`, `customerLinkPath`, `qrcode` package); image resize and
HEIC conversion (device side); idempotency keys only for order confirm; optimistic locking ("ข้อมูลถูกแก้ไขโดย {user}") and the nightly status job
(statuses are derived on read anyway); passwords use salted SHA-256 not argon2id; one browser = one database (no real multi-user concurrency).
