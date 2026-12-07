# User journeys — Studio Ledger (Bank Studio / Luminos)

Two roles exist (NFR-03). The **owner/admin** (คุณแบงค์) sees everything, including cost,
profit and stock value. **Staff** (พนักงาน, including technicians) record stock movements, sales
and site work, but never see cost, profit or stock value (STK-12).

Requirement codes refer to the NISIA Studio requirements summary (STK, QTN, SRV, NFR).
Demo logins: owner `banky.owner` / `ledger2569`, staff `staff` / `staff2569`.

---

## Owner journeys

### O1 · Morning check: how is the business doing? (STK-01, STK-10, STK-11)
1. Sign in → **หน้าหลัก** opens on the last warehouse used (Bank Studio).
2. Reads today's sales card: gross, number of orders, net income after platform fees.
3. Reads **กำไรสุทธิเดือนนี้** (vs. last month) and **มูลค่าสต็อก (ต้นทุน)**.
4. Checks **สินค้าใกล้หมด** and taps an item to plan a re-order.
5. Switches warehouse with the chip at the top → **Luminos** (stock is fully separate).

### O2 · Find a product and its cost layers (STK-02, STK-03, STK-04, STK-08)
1. **สินค้า** tab → products grouped by brand (Bank Studio) or category (Luminos).
2. Types **E27** in search → every matching item across all brands.
3. Opens a product → photo, price, quantity on hand, and **ล็อตสินค้า (ตัดแบบ FIFO)**: each lot
   with its own unit cost; the oldest lot is marked **ตัดก่อน** (sold first).

### O3 · Receive a new lot at a new cost (STK-07)
1. Product → **รับเข้าล็อต** → quantity, unit cost for this lot, date, note.
2. The app shows the lot code it will create (e.g. `LOT-2612-01`) and the total cost.
3. Save → the new lot appears under the product; no new QR needed (one QR per product).

### O4 · Record an online order with the real platform fee (STK-06, STK-08, STK-09, STK-10)
1. **บันทึกออเดอร์** (or scan a QR) → choose channel **Shopee / Lazada / หน้าร้าน**.
2. Fee % fills in per channel (e.g. Shopee 28.5%) and can be changed for this order.
3. Adds products and quantities; the ledger shows price → fee → **รายรับสุทธิ** → FIFO cost per
   lot → **กำไรสุทธิ**. Overselling is blocked.

### O5 · Label stock with QR codes (STK-05)
1. Product → **พิมพ์ QR** (or the home shortcut) → pick products and copies.
2. **พิมพ์** → A4 sheet of labels (QR + name + SKU + price) to stick on the goods.

### O6 · Month-end report (STK-10, STK-11)
1. **รายงาน** → choose warehouse and month.
2. Sees orders, sales, fees, net income, cost, net profit; daily and 6-month views.
3. Sees remaining stock value at cost for both warehouses.

### O7 · From a customer's call to a paid quotation — Luminos (SRV-01…03, QTN-01…07)
1. **หน้างาน & ใบงาน** → **บันทึกหน้างาน**: customer, address, photos per area
   (ห้องนั่งเล่น, ระเบียง…), items with quantities, notes — on the phone at the site.
2. **สรุปหน้างาน**: quantities are summed by type automatically (e.g. 4 rolls of LED strip).
3. **แปลงเป็นใบเสนอราคา** (one tap) → quotation pre-filled with Luminos stock prices and photos.
4. Chooses **มี VAT / ไม่มี VAT** (separate number series), adds the installation fee, sets
   **หัก ณ ที่จ่าย 3%** (installation only).
5. **สรุปใบเสนอราคา**: goods and installation are separate parts on one page; VAT 7% on each;
   withholding 3% on installation before VAT; the amount the customer really pays.
6. **ส่งลิงก์ลูกค้า** → link + QR code sent by LINE; **Export PDF** if a file is needed.

### O8 · Customer pays and the owner confirms (QTN-05, QTN-06)
1. The customer opens the link on a phone, sees both parts and the total, and taps
   **แนบสลิปการโอนเงิน**.
2. The quotation list shows **ได้รับสลิป** immediately; the owner opens it: slip image, amount,
   timeline (created → sent → opened → slip).
3. **ยืนยันรับชำระ** (or **ตีกลับสลิป** if the slip is wrong).

### O9 · Installation day and closing the job (SRV-04, SRV-06)
1. From the survey → **สร้างใบงาน** → job sheet for the technician: date/time, map, phone,
   each installation point with photo, items and method, plus notes.
2. After installation → **ปิดงานและตัดสต็อก**: after-photos, actual quantities used;
   Luminos stock is cut automatically (FIFO).

### O10 · Follow every lead (concept 5.1)
1. **CRM Workflow** board: ลูกค้าทัก → พูดคุย → ดูหน้างาน → มัดจำ → นัดติดตั้ง → ติดตั้ง →
   ดูแลหลังติดตั้ง 30 วัน → Finish.
2. Drags cards between stages; dropped leads go to **ไม่ไปต่อ (ปิดลง)** and can come back.
3. Daily to-do list beside the board.

---

## Staff journeys

### S1 · Start the shift (NFR-03, STK-12)
1. Sign in with the staff account → **หน้าหลัก** shows today's orders and units sold —
   no profit, no stock value.

### S2 · Pack and record an order by scanning (STK-06, STK-09)
1. **สแกน** → open the camera and scan the QR on the product (or type the SKU).
2. The product appears → **ขาย/ตัดสต็อก** → channel, fee %, quantity → **บันทึกการขาย**.
3. The ledger shows price, fee and net income only; stock is cut FIFO in the background.

### S3 · Receive a delivery (STK-07)
1. Scan or search the product → **รับเข้า** → quantity, date, note → save.
2. No cost field for staff; the owner's cost of the latest lot is used.

### S4 · Check stock on the shelf (STK-03, STK-04)
1. **สินค้า** → search or filter by brand → product detail shows lots and quantities
   (without cost).

### S5 · Technician on site — Luminos (SRV-01, SRV-04, SRV-06)
1. **บันทึกหน้างาน**: photos and items instead of paper notes.
2. Opens the **ใบงาน** on installation day: map, call customer, points and methods —
   no need to phone the office.
3. **เริ่มงาน** → after work **ปิดงานและตัดสต็อก** with after-photos.

### S6 · Daily sales report (STK-10)
1. **รายงาน** → orders, sales and net income for the day and month (no cost/profit).

---

## Customer journey (no login)

1. Receives a link (or QR) by LINE → sees the quotation: goods and installation in one page.
2. **แนบสลิปการโอนเงิน** → "ส่งสลิปแล้ว ขอบคุณค่ะ"; **ดาวน์โหลด PDF** if needed.

> Prototype note: data is stored in the browser, so the customer link works on the same
> device only until a shared backend is added.
