const { newCtx, Recorder, login, go, settle, readDB, makeImage, BASE, path, fs, ROOT } = require('./lib.cjs');

const CHAPTERS = [
  ['A1', 'เริ่มต้นวัน', 'Start the day'], ['A2', 'รับสินค้าเข้า', 'Receive stock'], ['A3', 'บันทึกยอดขาย', 'Record sales'],
  ['A4', 'ดูกำไรจริง', 'See true profit'], ['A5', 'พิมพ์ฉลาก QR', 'Print QR labels'], ['A6', 'ทำใบเสนอราคา', 'Quote an installation'],
  ['A7', 'รับชำระเงิน', 'Get paid'], ['A8', 'งานติดตั้ง', 'Run the install job'], ['A9', 'ควบคุมระบบ', 'Stay in control'],
].map(([id, titleTh, titleEn]) => ({ id, titleTh, titleEn }));

module.exports = async function owner(browser, tmp) {
  const R = new Recorder('owner', CHAPTERS);
  const ctx = await newCtx(browser);
  const page = await ctx.newPage();
  const S = (o) => R.shot(page, o);
  const btn = (n) => page.getByRole('button', { name: n });

  // ---------- A1
  await login(page, 'admin1');
  await S({ id: 'A1-login', chapter: 'A1', th: 'เข้าสู่ระบบด้วยบัญชีเจ้าของ', en: 'Sign in with the owner account', target: btn('เข้าสู่ระบบ') });
  await btn('เข้าสู่ระบบ').click();
  await page.waitForURL(/choose-warehouse/); await settle(page);
  await S({ id: 'A1-choose', chapter: 'A1', th: 'เลือกธุรกิจที่จะดู: Bank Studio', en: 'Pick the business to look at', target: page.getByRole('button', { name: /Bank Studio/ }) });
  await page.getByRole('button', { name: /Bank Studio/ }).click();
  await page.waitForURL((u) => u.pathname === '/'); await settle(page);
  await S({ id: 'A1-home', chapter: 'A1', th: 'ยอดขายและกำไรวันนี้ เห็นทันที', en: "Today's sales and profit at a glance", target: page.getByRole('link', { name: /กำไรสุทธิเดือนนี้/ }), scroll: null });
  await S({ id: 'A1-home-lowstock', chapter: 'A1', th: 'สินค้าใกล้หมด เตือนให้สั่งเพิ่มก่อนขาดตลาด', en: 'Low-stock products flagged before you run out', target: page.getByRole('link', { name: /^P3/ }), scroll: page.getByRole('link', { name: /^P3/ }) });

  // ---------- A2
  await go(page, '/products');
  await page.getByRole('searchbox').fill('E27'); await page.waitForTimeout(500); await settle(page);
  const e27 = page.getByRole('link', { name: /E27 Warm 9W/ });
  await S({ id: 'A2-search', chapter: 'A2', th: 'ค้นหา “E27” เจอสินค้า 3 รายการ', en: 'Search “E27” to find the product fast', target: e27 });
  await e27.click(); await page.waitForURL(/\/products\/[^/]+$/); await settle(page);
  const lots = page.getByText('ล็อตสินค้า (ตัดแบบ FIFO)');
  await S({ id: 'A2-lots', chapter: 'A2', th: 'ล็อตตัดแบบ FIFO พร้อมต้นทุนต่อหน่วย', en: 'FIFO lots with the unit cost, visible to the owner only', target: page.getByText(/^ทุน ฿/).first(), scroll: lots, center: false });
  await page.getByRole('link', { name: 'รับเข้าล็อต' }).click(); await page.waitForURL(/lots\/receive/); await settle(page);
  await page.getByLabel(/^จำนวน/).fill('24');
  await page.getByLabel(/^หมายเหตุ/).fill('รับของจากซัพพลายเออร์ ใบส่งของ DN-4821');
  await page.getByLabel(/ต้นทุนต่อหน่วย/).fill('58.50');
  await S({ id: 'A2-receive', chapter: 'A2', th: 'รับเข้า 24 ชิ้น ต้นทุนชิ้นละ ฿58.50', en: 'Receive 24 units at ฿58.50 each', target: btn('บันทึก'), scroll: null });
  await btn('บันทึก').click(); await page.waitForURL(/\/products\/[^/]+$/); await settle(page);
  await S({ id: 'A2-after', chapter: 'A2', th: 'สต็อกเพิ่มขึ้น ล็อตใหม่เข้าคิว FIFO', en: 'Stock goes up and the new lot joins the FIFO queue', target: page.getByText(/^ทุน ฿58\.50/).first(), scroll: page.getByText('ล็อตสินค้า (ตัดแบบ FIFO)'), center: false });
  await go(page, '/lots/pending');
  await S({ id: 'A2-pending', chapter: 'A2', th: 'ล็อตที่ยังไม่ใส่ต้นทุน รอเจ้าของกรอก', en: 'Lots without a cost wait here for the owner', target: page.getByText(/^LOT-/).first() });

  // ---------- A3
  await go(page, '/orders/new');
  const picker = page.getByRole('searchbox');
  await picker.fill('MR16'); await page.waitForTimeout(500);
  await page.getByRole('button', { name: /MR16 Warm 5W/ }).click();
  await picker.fill('Downlight'); await page.waitForTimeout(500);
  await page.getByRole('button', { name: /Downlight 9W/ }).click();
  await page.getByRole('group', { name: 'MR16 Warm 5W' }).getByLabel(/^จำนวน/).fill('3');
  await page.getByRole('group', { name: 'Downlight 9W' }).getByLabel(/^จำนวน/).fill('2');
  await page.getByLabel(/ช่องทางขาย/).selectOption({ label: 'Shopee' });
  await page.getByLabel(/เลขอ้างอิง/).fill('SP-2612080457');
  await S({ id: 'A3-items', chapter: 'A3', th: 'เพิ่มสินค้า 2 รายการ จำนวนและราคาต่อหน่วย', en: 'Add two items with quantity and price', target: page.getByRole('group', { name: 'Downlight 9W' }), scroll: page.getByRole('group', { name: 'MR16 Warm 5W' }), center: false });
  await S({ id: 'A3-channel', chapter: 'A3', th: 'ช่องทาง Shopee หักค่าธรรมเนียม 28.5%', en: 'Shopee is chosen and its 28.5% fee is applied', target: page.getByLabel(/ช่องทางขาย/), scroll: page.getByLabel(/ช่องทางขาย/) });
  await S({ id: 'A3-confirm', chapter: 'A3', th: 'ดูรายรับสุทธิก่อนกดยืนยันออเดอร์', en: 'Check net revenue, then confirm the order', target: btn('ยืนยันออเดอร์'), scroll: page.getByText('รายรับสุทธิ').last(), center: false });
  await btn('ยืนยันออเดอร์').click(); await page.waitForURL(/\/orders\/[^/]+$/); await settle(page);
  const soNo = (await page.getByText(/SO-BS-\d{4}-\d+/).first().innerText()).trim();
  await S({ id: 'A3-detail', chapter: 'A3', th: `ออเดอร์ ${soNo} ตัดสต็อก รู้กำไรทันที`, en: `Order ${soNo}: stock deducted FIFO, profit known at once`, target: page.getByText(/SO-BS-/).first(), scroll: null, top: true });
  const ret = page.getByRole('link', { name: /คืน/ }).first();

  // ---------- A4
  await go(page, '/reports');
  await S({ id: 'A4-day', chapter: 'A4', th: 'รายงานรายวัน: ออเดอร์และกำไรสุทธิ', en: 'Day report: orders and net profit', target: page.getByText('กำไรสุทธิ').first(), scroll: null });
  await page.getByText('รายเดือน (พ.ศ.)').click(); await settle(page);
  await page.getByLabel('เดือน (พ.ศ.)', { exact: true }).selectOption({ index: 1 }); await settle(page);
  await S({ id: 'A4-month', chapter: 'A4', th: 'รายงานรายเดือน: ยอดขาย ค่าธรรมเนียม กำไร', en: 'Month report: sales, fees, COGS and net profit', target: page.getByText('กำไรสุทธิ').first(), scroll: null, top: true });
  const ex = page.getByText(/ไม่รวม|รอต้นทุน/).filter({ hasText: /ไม่รวม/ }).first();
  if (await ex.count()) await S({ id: 'A4-excluded', chapter: 'A4', th: 'รายได้ที่ยังไม่รวมในกำไร (รอต้นทุน)', en: 'Revenue left out of profit until a cost is entered', target: ex, scroll: ex });
  else R.skip('A4-excluded', 'no excluded-revenue note shown for selected month');
  await S({ id: 'A4-csv', chapter: 'A4', th: 'ส่งออก CSV ให้นักบัญชี', en: 'Export a CSV for your accountant', target: page.getByRole('button', { name: /ดาวน์โหลด CSV/ }), scroll: page.getByRole('button', { name: /ดาวน์โหลด CSV/ }) });
  await go(page, '/reports/stock-value');
  await S({ id: 'A4-stockvalue', chapter: 'A4', th: 'มูลค่าสต็อกที่ราคาต้นทุน แยกตามแบรนด์', en: 'Stock value at cost, split by brand', target: page.getByRole('link', { name: 'ใส่ต้นทุนล็อต' }), scroll: null });

  // ---------- A5
  await go(page, '/labels');
  await page.getByRole('searchbox').fill('E27'); await page.waitForTimeout(500);
  await page.getByRole('button', { name: /E27 Warm 9W/ }).click(); await settle(page);
  await page.getByLabel(/จำนวนสำเนา/).fill('24');
  await S({ id: 'A5-labels', chapter: 'A5', th: 'เลือกสินค้า จำนวนสำเนา ตำแหน่งเริ่มต้น', en: 'Pick the product, copies and start position on the sheet', target: page.getByRole('button', { name: 'พิมพ์ฉลาก' }), scroll: null });

  // ---------- A6
  await go(page, '/');
  await page.getByRole('button', { name: /เปลี่ยนคลัง/ }).click(); await settle(page);
  await S({ id: 'A6-switch', chapter: 'A6', th: 'สลับไปธุรกิจ Luminos จากหัวหน้าจอ', en: 'Switch the header to Luminos', target: page.getByRole('button', { name: /Luminos/ }), scroll: null });
  await page.getByRole('button', { name: /Luminos/ }).click(); await settle(page);
  await go(page, '/quotations/new');
  await page.getByText('มี VAT', { exact: true }).click();
  await page.getByLabel('ชื่อลูกค้า').fill('คุณสมชาย ใจดี');
  await page.getByText('บุคคลธรรมดา', { exact: true }).click();
  await page.getByLabel('ที่อยู่').fill('88/12 ซ.สุขุมวิท 24 แขวงคลองตัน เขตคลองเตย กรุงเทพฯ 10110');
  await page.getByLabel('เบอร์โทร').fill('081-234-5678');
  await S({ id: 'A6-customer', chapter: 'A6', th: 'เลือกประเภทภาษีและกรอกข้อมูลลูกค้า', en: 'Choose VAT type and enter the customer', target: page.getByLabel('ชื่อลูกค้า'), scroll: null, top: true });
  await page.getByRole('button', { name: /เลือกสินค้าจากสต็อก/ }).click(); await settle(page);
  const pickProd = async (name) => {
    await page.getByRole('dialog').getByRole('searchbox').fill(name).catch(async () => { await page.getByRole('searchbox').last().fill(name); });
    await page.waitForTimeout(500);
    await page.getByRole('dialog').getByRole('button', { name: new RegExp(name) }).first().click().catch(async () => { await page.getByRole('button', { name: new RegExp(name) }).first().click(); });
    await page.waitForTimeout(300);
  };
  await pickProd('LED strip');
  await page.getByRole('button', { name: /เลือกสินค้าจากสต็อก/ }).click();
  await pickProd('Controller');
  const lines = page.locator('.qed-line');
  await lines.nth(0).getByLabel(/^จำนวน/).fill('10');
  await lines.nth(1).getByLabel(/^จำนวน/).fill('1');
  await S({ id: 'A6-products', chapter: 'A6', th: 'ค่าสินค้า: LED strip 10 เมตร + คอนโทรลเลอร์', en: 'Part 1: LED strip and controller with live line totals', target: lines.nth(0), scroll: lines.nth(0), center: false });
  await page.getByRole('button', { name: 'เพิ่มรายการค่าติดตั้ง' }).click();
  const inst = page.locator('.qed-line').nth(2);
  await inst.getByLabel('ชื่อรายการ').fill('ค่าติดตั้งไฟ LED ใต้ฝ้า ห้องนั่งเล่น');
  await inst.getByLabel(/^จำนวน/).fill('1');
  await inst.getByLabel(/ราคาต่อหน่วย/).fill('6500');
  await page.locator('.qed-switch').click();
  await page.getByLabel(/^มัดจำ/).fill('5000');
  await S({ id: 'A6-install', chapter: 'A6', th: 'ส่วนที่ 2: ค่าติดตั้ง และสวิตช์หัก ณ ที่จ่าย 3%', en: 'Part 2: installation fee with the 3% withholding tax switch', target: page.locator('.qed-switch'), scroll: page.locator('.qed-switch') });
  await btn(/ถัดไป: สรุปยอด/).click(); await page.waitForURL(/\/quotations\/[^/]+$/); await settle(page);
  await S({ id: 'A6-summary', chapter: 'A6', th: 'สรุปยอด: สินค้า + VAT, ค่าติดตั้ง, หัก ณ ที่จ่าย', en: 'Summary: products + VAT, installation, WHT on installation only', target: page.getByText('ยอดที่ลูกค้าชำระจริง').first(), scroll: page.getByText('ยอดที่ลูกค้าชำระจริง').first() });
  await S({ id: 'A6-issue', chapter: 'A6', th: 'ตรวจครบแล้ว กด “ออกใบเสนอราคา”', en: 'All good: issue the quotation', target: btn('ออกใบเสนอราคา'), scroll: null });
  await btn('ออกใบเสนอราคา').click(); await page.waitForTimeout(600); await settle(page);
  const qtId = page.url().split('/quotations/')[1].split(/[/?#]/)[0];
  const qtNo = (await page.getByText(/QT-LM-V-\d{4}-\d+/).first().innerText()).trim();
  await S({ id: 'A6-issued', chapter: 'A6', th: `ออกเลขที่ ${qtNo} สำเร็จ`, en: `Quotation ${qtNo} issued`, target: page.getByText(/QT-LM-V-/).first(), scroll: null, top: true });
  const linkBox = page.getByText('ลิงก์สำหรับลูกค้า').first();
  await S({ id: 'A6-link', chapter: 'A6', th: 'ลิงก์และ QR สำหรับส่งให้ลูกค้าทาง LINE', en: 'Customer link and QR code to send by LINE', target: linkBox, scroll: linkBox });
  const db1 = await readDB(page);
  const qt = db1.quotations.find((q) => q.id === qtId);
  const token = qt.token;

  // ---------- A7
  await go(page, '/q/' + token);
  await S({ id: 'A7-customer', chapter: 'A7', th: 'ลูกค้าเปิดลิงก์: เห็นทั้ง 2 ส่วนของใบเสนอราคา', en: 'The customer opens the link and sees both parts', target: page.getByText(/ค่าสินค้า/).first(), scroll: null, top: true });
  const slipFile = await makeImage(browser, path.join(tmp, 'slip.png'), { title: 'โอนเงินสำเร็จ', lines: ['จาก: นายสมชาย ใจดี', 'ไปยัง: บจก. ลูมินอส', 'จำนวนเงิน: 5,000.00 บาท', 'วันที่: 08 ธ.ค. 2569 14:32', 'เลขที่รายการ: 0128834561'] });
  await page.getByRole('button', { name: 'แนบสลิปการโอนเงิน' }).click(); await settle(page);
  await page.locator('#slip-file').setInputFiles(slipFile);
  await page.getByLabel(/จำนวนเงินที่โอน/).fill('5000');
  await page.getByLabel(/หมายเหตุ/).fill('โอนมัดจำ');
  await S({ id: 'A7-upload', chapter: 'A7', th: 'แนบสลิปโอนมัดจำ ฿5,000', en: 'The customer attaches the transfer slip for the ฿5,000 deposit', target: page.getByRole('button', { name: 'ส่งสลิป' }), scroll: page.getByRole('button', { name: 'ส่งสลิป' }) });
  await page.getByRole('button', { name: 'ส่งสลิป' }).click(); await page.waitForTimeout(700); await settle(page);
  await S({ id: 'A7-received', chapter: 'A7', th: 'ระบบแจ้งว่าได้รับสลิปแล้ว รอเจ้าของตรวจ', en: 'Slip received: now waiting for the owner to check', target: page.getByRole('status').first(), scroll: page.getByRole('status').first() });
  await go(page, '/slips');
  await S({ id: 'A7-slips', chapter: 'A7', th: 'สลิปรอตรวจ: ' + qtNo, en: 'Slips to review: ' + qtNo, target: page.locator('[role=list] a', { hasText: qtNo }).first(), scroll: null });
  await page.locator('[role=list] a', { hasText: qtNo }).first().click(); await page.waitForURL(/\/slips\/[^/]+$/); await settle(page);
  await S({ id: 'A7-confirm', chapter: 'A7', th: 'ยอดตรงกัน กด “ยืนยันรับชำระ”', en: 'Amounts match: confirm the payment', target: btn('ยืนยันรับชำระ'), scroll: null });
  await btn('ยืนยันรับชำระ').click(); await page.waitForTimeout(700); await settle(page);
  await go(page, '/quotations/' + qtId);
  await S({ id: 'A7-deposit', chapter: 'A7', th: 'สถานะเป็น “รับมัดจำแล้ว” ยอดคงเหลือคำนวณให้', en: 'Status moves to deposit paid and the balance is updated', target: page.getByText('ยืนยันรับชำระแล้ว').first(), scroll: page.getByText('ยืนยันรับชำระแล้ว').first() });
  await page.getByRole('button', { name: 'บันทึกการชำระ' }).click(); await settle(page);
  await page.getByLabel('วิธีชำระ').selectOption('CASH').catch(() => {});
  await S({ id: 'A7-cash', chapter: 'A7', th: 'ลูกค้าจ่ายส่วนที่เหลือเป็นเงินสด: บันทึกเอง', en: 'Record the remaining balance paid in cash', target: page.getByRole('button', { name: 'บันทึกการชำระ' }).last(), scroll: null });
  await page.getByRole('dialog').getByRole('button', { name: 'บันทึกการชำระ' }).click(); await page.waitForTimeout(700); await settle(page);
  await S({ id: 'A7-paid', chapter: 'A7', th: 'ชำระครบแล้ว สถานะ “ชำระแล้ว”', en: 'Fully paid: status is now PAID', target: page.getByText(/^ชำระแล้ว|^ชำระครบ/).first(), scroll: null, top: true });

  // ---------- A8
  await page.evaluate(() => window.scrollTo(0, 0));
  const woBtn = page.getByRole('button', { name: 'สร้างใบงาน' });
  await S({ id: 'A8-create', chapter: 'A8', th: 'จากใบเสนอราคาที่ชำระแล้ว กด “สร้างใบงาน”', en: 'From the paid quotation, create the work order', target: woBtn, scroll: woBtn });
  await woBtn.click(); await settle(page);
  await page.getByRole('link', { name: 'กรอกรายละเอียดทั้งหมด' }).click(); await page.waitForURL(/workorders\/new/); await settle(page);
  await page.getByLabel('ที่อยู่หน้างาน').fill('88/12 ซ.สุขุมวิท 24 แขวงคลองตัน เขตคลองเตย กรุงเทพฯ 10110');
  await page.getByLabel('ลิงก์แผนที่').fill('https://maps.google.com/?q=13.7218,100.5693');
  const d = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  await page.getByLabel(/^วันนัด/).fill(d);
  await page.getByLabel(/^เวลา/).fill('09:30');
  await page.getByLabel(/^ชื่อช่าง/).fill('ช่างเอ, ช่างบี');
  const pos = ['ห้องนั่งเล่น ใต้ฝ้าด้านหน้าทีวี', 'กล่องไฟหลังตู้เก็บของ'];
  const notes = page.getByLabel(/ตำแหน่ง/);
  for (let i = 0; i < Math.min(2, await notes.count()); i++) await notes.nth(i).fill(pos[i]);
  await page.getByLabel('วิธีติดตั้ง').fill('เดินรางอลูมิเนียมใต้ฝ้า ติดตั้งแถบ LED พร้อมคอนโทรลเลอร์ ทดสอบไฟก่อนส่งมอบ');
  await S({ id: 'A8-form', chapter: 'A8', th: 'กรอกนัดหมาย ช่าง แผนที่ และวิธีติดตั้ง', en: 'Fill in appointment, technicians, map and method', target: page.getByLabel(/^วันนัด/), scroll: page.getByLabel(/^วันนัด/) });
  await btn('สร้างใบงาน').click(); await page.waitForURL(/\/workorders\/[^/]+$/); await settle(page);
  const woId = page.url().split('/workorders/')[1].split(/[/?#]/)[0];
  const dbw = await readDB(page);
  const wo = dbw.workOrders.find((w) => w.id === woId);
  const woNo = wo.number;
  const tokKey = Object.keys(wo).find((k) => /token/i.test(k));
  const wtoken = wo[tokKey];
  const lnk = page.getByText('ลิงก์', { exact: false }).filter({ hasText: /ช่าง/ }).first();
  await go(page, '/w/' + wtoken);
  await S({ id: 'A8-tech', chapter: 'A8', th: 'ลิงก์ช่าง: นัด ที่อยู่ แผนที่ ไม่มีราคา', en: 'Technician link: schedule, address and map, no prices', target: page.getByRole('link', { name: /โทร|แผนที่/ }).first(), scroll: null, top: true });
  await go(page, '/workorders/' + woId);
  await btn('ปิดงาน').click(); await page.waitForTimeout(400); await settle(page);
  await S({ id: 'A8-complete-dlg', chapter: 'A8', th: 'ยืนยัน “ปิดงานและตัดสต็อก” แบบ FIFO', en: 'Confirm: stock is deducted FIFO and profit is booked', target: page.getByRole('dialog').getByRole('button', { name: 'ปิดงานและตัดสต็อก' }), scroll: null });
  await page.getByRole('dialog').getByRole('button', { name: 'ปิดงานและตัดสต็อก' }).click(); await page.waitForTimeout(700); await settle(page);
  await S({ id: 'A8-done', chapter: 'A8', th: 'ปิดงานแล้ว สต็อกถูกตัดและกำไรเข้ารายงาน', en: 'Closed: Luminos stock deducted, revenue and profit recorded', target: page.getByText(/ปิดงานแล้ว/).first(), scroll: null, top: true });
  await go(page, `/workorders/${woId}/dn`);
  await S({ id: 'A8-dn', chapter: 'A8', th: 'ใบส่งของ (DN) พร้อมช่องเซ็นรับ', en: 'Delivery note with signature lines', target: null, scroll: null, top: true });

  // ---------- A9
  await go(page, '/admin/users');
  await S({ id: 'A9-users', chapter: 'A9', th: 'สร้างบัญชีพนักงาน กำหนดคลังที่เห็นได้', en: 'Create staff accounts and assign warehouses', target: page.getByText('staff_bs').first(), scroll: null, top: true });
  await go(page, '/admin/settings');
  await S({ id: 'A9-settings', chapter: 'A9', th: 'ตั้งค่าข้อมูลบริษัท ช่องทางขายและค่าธรรมเนียม', en: 'Issuer data, sales channels and fees', target: null, scroll: null, top: true });
  await go(page, '/admin/audit');
  await S({ id: 'A9-audit', chapter: 'A9', th: 'บันทึกการแก้ไข: ใครเปลี่ยนอะไร ก่อน-หลัง', en: 'Audit log: who changed what, before and after', target: page.locator('main li, main a, main [role=listitem]').first(), scroll: null, top: true });

  return { R, ctx, page };
};
