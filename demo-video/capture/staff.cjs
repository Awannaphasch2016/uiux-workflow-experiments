const { newCtx, Recorder, login, go, settle, readDB, makeImage, path } = require('./lib.cjs');

const CHAPTERS = [
  { id: 'B1', titleTh: 'พนักงาน Bank Studio — ขายและรับของ', titleEn: 'Bank Studio staff — sell & receive' },
  { id: 'B2', titleTh: 'พนักงาน Luminos — สำรวจหน้างาน', titleEn: 'Luminos staff — site survey' },
  { id: 'B3', titleTh: 'ช่างติดตั้ง — ลิงก์ใบงาน', titleEn: 'Technician — work-order link' },
];

module.exports = async function staff(browser, tmp) {
  const R = new Recorder('staff', CHAPTERS);
  let ctx = await newCtx(browser);
  let page = await ctx.newPage();
  const S = (o) => R.shot(page, o);
  const btn = (n) => page.getByRole('button', { name: n });

  // ---------- B1
  await login(page, 'staff_bs');
  await S({ id: 'B1-login', chapter: 'B1', th: 'พนักงานเข้าสู่ระบบด้วยบัญชีของตัวเอง', en: 'Staff sign in with their own account', target: btn('เข้าสู่ระบบ') });
  await btn('เข้าสู่ระบบ').click();
  await page.waitForURL((u) => u.pathname === '/'); await settle(page);
  await S({ id: 'B1-home', chapter: 'B1', th: 'หน้าหลักพนักงาน: จำนวนออเดอร์ ไม่มีตัวเลขเงิน', en: 'Staff home shows counts only: no money, no cost', target: page.getByRole('link', { name: 'สแกนขาย' }), scroll: null });

  await go(page, '/scan?ctx=sell');
  const search = page.getByRole('searchbox');
  await search.fill('E27 Warm'); await page.waitForTimeout(500);
  const row = page.getByRole('button', { name: /E27 Warm 9W/ }).first();
  await S({ id: 'B1-scan-search', chapter: 'B1', th: 'พิมพ์ชื่อสินค้า แตะผลลัพธ์เพื่อเพิ่ม', en: 'Type a product name and tap the result to add it', target: row, scroll: null });
  await row.click(); await page.waitForTimeout(300);
  await S({ id: 'B1-scan-added', chapter: 'B1', th: 'แตะครั้งเดียว เพิ่ม +1 เข้าออเดอร์ทันที', en: 'One tap adds +1 to the running order', target: page.getByRole('link', { name: 'ไปที่ออเดอร์' }).first(), scroll: null, toasts: true });
  await search.fill('Panel 18'); await page.waitForTimeout(500);
  await page.getByRole('button', { name: /Panel 18W/ }).first().click(); await page.waitForTimeout(300);
  await search.fill('E27 Warm'); await page.waitForTimeout(500);
  await page.getByRole('button', { name: /E27 Warm 9W/ }).first().click(); await page.waitForTimeout(300);
  await page.waitForTimeout(3500);
  await S({ id: 'B1-scan-grow', chapter: 'B1', th: 'ออเดอร์โตขึ้นเรื่อยๆ: 3 ชิ้นใน 2 รายการ', en: 'The order keeps growing as you add items', target: page.getByRole('link', { name: /ไปที่ออเดอร์ \(/ }), scroll: page.getByRole('link', { name: /ไปที่ออเดอร์ \(/ }) });
  await page.getByRole('link', { name: /ไปที่ออเดอร์ \(/ }).click(); await page.waitForURL(/orders\/new/); await settle(page);
  await page.getByLabel(/ช่องทางขาย/).selectOption({ label: 'Lazada' });
  await page.getByLabel(/เลขอ้างอิง/).fill('LZ-90317');
  await S({ id: 'B1-confirm', chapter: 'B1', th: 'เลือกช่องทางและเลขอ้างอิง แล้วยืนยัน', en: 'Pick the channel and reference, then confirm', target: btn('ยืนยันออเดอร์'), scroll: page.getByLabel(/เลขอ้างอิง/) });
  await btn('ยืนยันออเดอร์').click(); await page.waitForURL(/\/orders\/[^/]+$/); await settle(page);
  const so = (await page.getByText(/SO-BS-\d{4}-\d+/).first().innerText()).trim();
  await S({ id: 'B1-order-done', chapter: 'B1', th: `${so} บันทึกแล้ว สต็อกถูกตัดทันที`, en: `Order ${so} saved and stock deducted`, target: page.getByText(/SO-BS-/).first(), scroll: null, top: true });

  await go(page, '/products?q=E27'); await page.getByRole('searchbox').fill('E27 Cool'); await page.waitForTimeout(500);
  await page.getByRole('link', { name: /E27 Cool 9W/ }).click(); await page.waitForURL(/\/products\/[^/]+$/); await settle(page);
  await page.getByRole('link', { name: 'รับเข้าล็อต' }).click(); await page.waitForURL(/lots\/receive/); await settle(page);
  await page.getByLabel(/^จำนวน/).fill('30');
  await page.getByLabel(/^หมายเหตุ/).fill('รับของจากซัพพลายเออร์ ใบส่งของ DN-4822');
  await S({ id: 'B1-receive', chapter: 'B1', th: 'รับเข้าล็อต: จำนวนและวันที่ ไม่มีช่องต้นทุน', en: 'Receive a lot: quantity and date only, no cost field', target: btn('บันทึก'), scroll: null });
  await btn('บันทึก').click(); await page.waitForURL(/\/products\/[^/]+$/); await settle(page);
  await S({ id: 'B1-product', chapter: 'B1', th: 'หน้าสินค้า: เห็นจำนวนคงเหลือ แต่ไม่เห็นต้นทุน', en: 'Product page: quantity on hand, never the cost', target: page.getByText(/คงเหลือ \d+ ชิ้น/).first(), scroll: null, top: true });

  await go(page, '/reports');
  await S({ id: 'B1-reports', chapter: 'B1', th: 'รายงานของพนักงาน: จำนวนที่ขายเท่านั้น', en: 'Staff report: units sold only, no money figures', target: page.getByText(/ไม่แสดงตัวเลขเงิน/).first(), scroll: null, top: true });
  await go(page, '/quotations');
  await S({ id: 'B1-403', chapter: 'B1', th: 'หน้าของเจ้าของ พนักงานเข้าไม่ได้', en: 'Owner-only pages are blocked for staff', target: page.getByText('คุณไม่มีสิทธิ์เข้าถึงหน้านี้').first(), scroll: null, top: true });
  await ctx.close();

  // ---------- B2
  ctx = await newCtx(browser); page = await ctx.newPage();
  await login(page, 'staff_lm');
  await btn('เข้าสู่ระบบ').click();
  await page.waitForURL((u) => u.pathname === '/'); await settle(page);
  const newSv = page.getByRole('link', { name: 'บันทึกหน้างานใหม่' });
  await S({ id: 'B2-home', chapter: 'B2', th: 'หน้าหลัก Luminos: “บันทึกหน้างานใหม่”', en: 'Luminos home with “New site survey”', target: newSv, scroll: newSv });
  await newSv.click(); await page.waitForURL(/surveys\/new/); await settle(page);
  await page.getByLabel('ชื่อลูกค้า').fill('คุณสมชาย ใจดี');
  await page.getByLabel('เบอร์โทร').fill('081-234-5678');
  await page.getByLabel('ที่อยู่หน้างาน').fill('88/12 ซ.สุขุมวิท 24 แขวงคลองตัน เขตคลองเตย กรุงเทพฯ 10110');
  await page.getByLabel('ลิงก์แผนที่').fill('https://maps.google.com/?q=13.7218,100.5693');
  await S({ id: 'B2-form', chapter: 'B2', th: 'กรอกลูกค้า เบอร์โทร ที่อยู่ และลิงก์แผนที่', en: 'Customer, phone, address and map link', target: page.getByLabel('ชื่อลูกค้า'), scroll: null, top: true });
  const imgs = [];
  const cols = ['#d9cfbd', '#c8d6cf', '#cfd3e0'];
  const names = ['ห้องนั่งเล่น', 'ห้องครัว', 'ห้องนอน'];
  for (let i = 0; i < 3; i++) imgs.push(await makeImage(browser, path.join(tmp, `site${i + 1}.png`), { title: `รูปหน้างาน ${i + 1}`, lines: [names[i], 'ฝ้าเพดานสูง 2.8 ม.'], color: ['#7a5c1f', '#1f6a7a', '#5a3d7a'][i], w: 640, h: 480 }));
  await page.locator('input[type=file][accept*="jpeg"]').setInputFiles(imgs); await page.waitForTimeout(800); await settle(page);
  const photoTile = page.getByRole('button', { name: /รูปหน้างาน 1/ }).first();
  await S({ id: 'B2-photos', chapter: 'B2', th: 'แนบรูปหน้างาน 3 รูปจากกล้อง', en: 'Add three site photos from the camera', target: photoTile, scroll: photoTile });
  // items from stock
  await page.getByRole('button', { name: /\+ เลือกสินค้าจากสต็อก/ }).click(); await settle(page);
  const pick = async (name) => {
    await page.getByRole('dialog').getByRole('searchbox').fill(name); await page.waitForTimeout(500);
    await page.getByRole('dialog').getByRole('button', { name: new RegExp(name) }).first().click(); await page.waitForTimeout(300);
  };
  await pick('LED strip');
  const more = page.getByRole('button', { name: /\+ เลือกสินค้าจากสต็อก/ });
  await more.click(); await pick('Controller');
  const notes = page.getByLabel(/ตำแหน่ง/);
  await notes.nth(0).fill('ห้องนั่งเล่น ใต้ฝ้าด้านหน้าทีวี');
  await notes.nth(1).fill('กล่องไฟหลังตู้เก็บของ');
  const qtys = page.locator('.srv-items').getByLabel(/^จำนวน/);
  if (await qtys.count()) { await qtys.nth(0).fill('12').catch(() => {}); }
  const itemsSheet = page.locator('.srv-items');
  await S({ id: 'B2-items', chapter: 'B2', th: 'เพิ่มสินค้าจากสต็อก ใส่จำนวนและตำแหน่งติดตั้ง', en: 'Add stock items with quantity and install position', target: page.locator('.srv-item').first(), scroll: itemsSheet, center: false });
  await page.getByRole('button', { name: 'เลือกรูป', exact: true }).first().click(); await settle(page);
  await page.getByRole('dialog').getByRole('button', { name: 'รูปหน้างาน 1' }).click();
  await S({ id: 'B2-tag', chapter: 'B2', th: 'แท็กรูปให้ตรงกับรายการสินค้า', en: 'Tag the photo to the matching item', target: page.getByRole('dialog').getByRole('button', { name: 'รูปหน้างาน 1' }), scroll: null });
  await page.getByRole('dialog').getByRole('button', { name: 'เสร็จ' }).click(); await settle(page);
  await page.getByLabel(/^บันทึกทั่วไป/).fill('เดินสายใต้ฝ้า ลูกค้าต้องการเสร็จก่อนสิ้นเดือน');
  await btn('บันทึกหน้างาน').click(); await page.waitForTimeout(900); await settle(page);
  await go(page, '/surveys');
  const svRow = page.locator('[role=listitem] a', { hasText: 'คุณสมชาย' }).first();
  const svNo = (await svRow.innerText()).match(/SV-LM-\d{4}-\d+/)?.[0] ?? 'SV';
  await S({ id: 'B2-saved', chapter: 'B2', th: `บันทึกแล้ว ${svNo} ส่งต่อให้เจ้าของได้`, en: `Saved as ${svNo}: the owner can turn it into a quote`, target: svRow, scroll: null, top: true });
  await go(page, '/workorders');
  const woRow = page.locator('[role=listitem] a').first();
  const woNo = (await woRow.innerText()).match(/WO-LM-\d{4}-\d+/)?.[0] ?? 'WO';
  await S({ id: 'B2-workorders', chapter: 'B2', th: `ใบงานที่นัดไว้ เช่น ${woNo}`, en: `Scheduled work orders such as ${woNo}`, target: woRow, scroll: null, top: true });
  await woRow.click(); await page.waitForURL(/\/workorders\/[^/]+$/); await settle(page);
  await S({ id: 'B2-wo-detail', chapter: 'B2', th: 'ดูใบงานได้อย่างเดียว ไม่มีราคา', en: 'Work orders are read-only, with no prices', target: page.getByText('รายการสินค้า').first(), scroll: null, top: true });

  // ---------- B3
  const dbs = await readDB(page);
  const wo = dbs.workOrders.find((w) => w.number === woNo) || dbs.workOrders[0];
  const tk = wo[Object.keys(wo).find((k) => /token/i.test(k))];
  await go(page, '/w/' + tk);
  await S({ id: 'B3-tech', chapter: 'B3', th: 'ช่างเปิดลิงก์ ไม่ต้องมีบัญชี: นัดและที่อยู่', en: 'The installer opens the link, no account needed: time and address', target: page.getByRole('link', { name: /โทร/ }).first(), scroll: null, top: true });
  return { R, ctx, page };
};
