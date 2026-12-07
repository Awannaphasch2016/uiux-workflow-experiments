# User journeys — Bank Studio · Luminos back office

Who uses the system and how, step by step. Each step names the screen (SRS §8.1) and the route in the web app.
Demo accounts: `admin1` (owner), `staff_bs`, `staff_lm`, `staff_both` — password `demo1234`.

## Roles in one line

| Role | Who | Sees | Never sees |
|---|---|---|---|
| Owner (Admin) | Khun Bank and trusted managers | Both businesses, cost, profit, stock value, quotations, users, settings, audit log | — |
| Staff | Shop and installation staff | Only the warehouses assigned to them; quantities and sales | Cost, profit, stock value, quotations, settings |
| Customer | Quotation recipient | One quotation through its link (S-15) | Anything else |
| Technician | Installer, no account | One work order through its link (S-18), no prices | Anything else |

---

## A. Owner journeys (Admin)

### A1. Start the day — see how the business is doing
1. **Sign in** (S-01, `/login`) → **choose a business** Bank Studio or Luminos (S-02).
2. **Home** (S-03, `/`): today's sales, orders, net revenue and net profit; this month's profit; stock value at cost; slips waiting for review; lots waiting for a cost.
3. Tap a tile to jump to its list (e.g. "ล็อตรอต้นทุน" → S-07).

### A2. Receive stock and enter its cost (Bank Studio)
1. **Products** (S-04, `/products`): search "E27" → open the product.
2. **Product page**: lots in FIFO order with unit cost (owner only) and the last 50 movements.
3. **รับเข้าล็อต** (S-07): quantity, received date, unit cost (optional) → save. Stock on hand rises.
4. Lots saved without a cost appear in **ล็อตที่รอใส่ต้นทุน**; the owner enters the cost later, and profit reports re-price automatically.

### A3. Record the day's marketplace sales
1. **บันทึกออเดอร์** (S-08, `/orders/new`): scan or search products, quantity and price, channel Shopee (fee 28.50 % prefilled), marketplace reference.
2. **Confirm** → stock is deducted FIFO, the order gets its number `SO-BS-2569-000001`, and profit for the order is known at once.
3. Later: **return** goods (restock or write-off, fee kept) or **void** an order entered by mistake (reason required).

### A4. Check true profit
1. **Reports** (S-10, `/reports`): day or month (BE) → orders, gross sales, platform fees, net revenue, COGS, write-offs, **net profit**.
2. Rows with a lot still waiting for cost are listed separately ("รายได้ที่ไม่รวมในกำไร").
3. **Stock value** (STK-11) and **CSV export** for the accountant.

### A5. Print QR labels
1. **พิมพ์ฉลาก QR** (S-11, `/labels`): product, copies, start position on an A4 3×8 sticker sheet → print.

### A6. Quote an installation job (Luminos)
1. Switch the header to **Luminos**.
2. **ใบเสนอราคา → สร้าง** (S-13): VAT or non-VAT, customer (individual / company + tax ID), **Part 1 products** from stock with pictures, **Part 2 installation**, WHT 3 % switch, deposit, validity.
3. **สรุปยอด**: products + VAT, installation + VAT, WHT on installation only, amount the customer actually pays.
4. **Issue** → number `QT-LM-V-2569-0001`, customer link and QR code → send the link by LINE.

### A7. Get paid
1. The customer opens the link (S-15), sees both parts and uploads a transfer slip.
2. **สลิปรอตรวจ** (S-14): the owner compares slip and amount → **confirm** or **reject** with a reason. Status moves ISSUED → DEPOSIT_PAID → PAID. Cash payments can also be recorded directly.

### A8. Run the installation job
1. From the paid quotation → **สร้างใบงาน** (S-17): appointment, technicians, items, method.
2. Send the **technician link** (S-18): customer, phone, map, items with positions, method, photos — no prices.
3. After the job → **ปิดงานและตัดสต็อก**: Luminos stock is deducted FIFO and job revenue, COGS and profit go to the report.
4. **Delivery note** (DN) prints with signature lines.

### A9. Keep control
1. **ผู้ใช้** (S-12): create staff accounts, assign warehouses, reset passwords, deactivate.
2. **ตั้งค่า**: issuer data, logos, bank text, terms, channels and fees, units.
3. **บันทึกการแก้ไข** (audit log): who changed what, before and after.

---

## B. Staff journeys

### B1. Bank Studio staff (`staff_bs`) — sell and receive
1. **Sign in** → lands straight on Home (one warehouse).
2. **Home**: today's order count and units sold — no money figures.
3. **สแกนขาย** (S-06): scan product QR codes; each scan adds +1 to the order ("+1 {name}"); or search by typing.
4. **Confirm the order** with channel and reference (back-date up to 7 days).
5. **รับเข้าล็อต**: scan the product, enter quantity and date — there is no cost field.
6. **Product page**: quantity on hand and lots without cost.
7. **Reports**: quantity-only summary (orders, voids, units sold per product).
8. Trying an owner-only page (e.g. quotations) shows "คุณไม่มีสิทธิ์เข้าถึงหน้านี้".

### B2. Luminos staff (`staff_lm`) — site survey
1. **Sign in** → Luminos Home with "บันทึกหน้างานใหม่".
2. **บันทึกหน้างาน** (S-16): customer, phone, address, map link; take photos on site; add items (from stock or free text) with quantity and position; tag photos to items; notes → save (`SV-LM-2569-0001`).
3. The owner converts the survey into a quotation in one tap (A6).
4. **ใบงาน** (S-17): view scheduled work orders read-only, without prices.

### B3. Technician (no account)
1. Opens the work-order link on the phone: appointment, call the customer, open the map, items and positions, method, photos.
