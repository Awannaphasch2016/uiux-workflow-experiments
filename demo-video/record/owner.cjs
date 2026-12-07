const { open, Rec, H, BASE } = require('./lib.cjs');
const OUT = process.argv[2] || __dirname + '/out';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const { browser, page } = await open();
  const h = H(page);
  const rec = new Rec(page, OUT + '/frames-owner', 780, 1688);
  const byRole = (r, n) => page.getByRole(r, { name: n });
  try {
    await page.goto(BASE + '/login'); await page.evaluate(() => localStorage.clear()); await page.goto(BASE + '/login');
    await page.getByLabel('ชื่อผู้ใช้').waitFor();
    await rec.start();

    rec.mark('O1');
    await h.wait(1200);
    await h.type(page.getByLabel('ชื่อผู้ใช้'), 'banky.owner');
    await h.type(page.getByLabel('รหัสผ่าน'), 'ledger2569');
    await h.tap(byRole('button', 'เข้าสู่ระบบ'), 1800);
    await h.scroll(420, 1200); await h.wait(1200); await h.scroll(-420, 800); await h.wait(600);

    rec.mark('O2');
    await h.tap(page.getByRole('link', { name: 'สินค้า', exact: true }).last(), 1200);
    await h.type(page.getByPlaceholder('ค้นหาชื่อหรือ SKU'), 'E27', 1200);
    await h.tap(page.getByText('หลอด LED E27 9W Daylight').first(), 1500);
    await h.scroll(380, 1100); await h.wait(1600);

    rec.mark('O3');
    await h.tap(page.getByRole('link', { name: 'รับเข้าล็อต' }), 1200);
    await h.type(page.locator('.stepper input').first(), '200');
    await h.type(page.getByLabel(/ต้นทุนต่อชิ้น/), '31', 900);
    await h.tap(byRole('button', 'บันทึกรับเข้า'), 1800);
    await h.scroll(380, 900); await h.wait(1500);

    rec.mark('O4');
    await page.goto(BASE + '/'); await h.wait(900);
    await h.tap(page.getByRole('link', { name: 'บันทึกออเดอร์' }), 1100);
    await h.tap(page.locator('.segmented__opt').filter({ hasText: 'Lazada' }), 700); await h.tap(page.locator('.segmented__opt').filter({ hasText: 'Shopee' }), 700);
    await h.tap(page.getByRole('button', { name: /เพิ่มสินค้า/ }), 900);
    await h.type(page.getByLabel('ค้นหาสินค้า'), 'E27 9W', 900);
    await h.tap(page.locator('.sheet').getByText('หลอด LED E27 9W Daylight').first(), 1000);
    await h.tap(page.locator('.stepper button[aria-label="เพิ่ม"]').first(), 450);
    await h.tap(page.locator('.stepper button[aria-label="เพิ่ม"]').first(), 900);
    await h.scroll(500, 1100); await h.wait(1800);
    await h.tap(byRole('button', 'บันทึกการขาย'), 1800);

    rec.mark('O5');
    await page.goto(BASE + '/products/p-e27-9'); await h.wait(800);
    await h.tap(page.getByRole('link', { name: 'พิมพ์ QR' }), 2600);
    await h.scroll(400, 1000); await h.wait(1200);

    rec.mark('O6');
    await page.goto(BASE + '/'); await h.wait(600);
    await h.tap(page.locator('.navbar a').filter({ hasText: 'รายงาน' }), 1800);
    await h.scroll(450, 1200); await h.wait(1000); await h.scroll(-450, 700);
    await h.tap(page.locator('[role=tab], .segmented__opt').filter({ hasText: 'รายเดือน' }).first(), 1800);
    await h.scroll(450, 1200); await h.wait(1400);

    rec.mark('O7');
    await page.goto(BASE + '/'); await h.wait(700);
    await h.tap(page.getByLabel('เลือกคลัง'), 900);
    await h.tap(page.locator('.sheet-list button').filter({ hasText: 'Luminos' }), 1300);
    await h.tap(page.getByRole('link', { name: 'บันทึกหน้างาน' }), 1100);
    await h.type(page.getByPlaceholder('เช่น คุณสมชาย · บ้านพักสันทราย'), 'คุณวิภา · บ้านริมดอย');
    await h.type(page.getByPlaceholder('บ้านเลขที่ ตำบล อำเภอ จังหวัด'), '88 ต.สุเทพ อ.เมือง เชียงใหม่');
    await h.type(page.getByPlaceholder('08x-xxx-xxxx'), '089-555-0142', 700);
    const [fc] = await Promise.all([page.waitForEvent('filechooser'), h.tap(byRole('button', /ถ่ายรูป/), 200)]);
    await fc.setFiles(__dirname + '/room.png'); await h.wait(1100);
    await h.tap(page.locator('.svc-chip').filter({ hasText: 'ห้องนั่งเล่น' }), 600);
    await h.tap(byRole('button', 'เพิ่มรูป'), 1000);
    await h.tap(page.locator('.svc-addline'), 800);
    await h.type(page.getByPlaceholder('ชื่อหรือ SKU'), 'COB', 800);
    await h.tap(page.locator('.svc-pick .row').first(), 1000);
    await page.locator('.sheet').waitFor({ state: 'hidden' }).catch(() => {});
    await h.tap(page.locator('.svc-addline'), 800);
    await h.type(page.getByPlaceholder('ชื่อหรือ SKU'), 'Controller', 800);
    await h.tap(page.locator('.svc-pick .row').first(), 1000);
    await page.locator('.sheet').waitFor({ state: 'hidden' }).catch(() => {});
    for (let i = 0; i < 3; i++) await h.tap(page.locator('.stepper button[aria-label="เพิ่ม"]').first(), i < 2 ? 400 : 900);
    await h.scroll(300, 800);
    await h.tap(byRole('button', 'บันทึกหน้างาน'), 1800);
    await h.scroll(400, 1000); await h.wait(1000);
    await h.tap(byRole('button', 'แปลงเป็นใบเสนอราคา'), 1600);
    await h.scroll(500, 1200); await h.wait(600);
    await h.tap(page.locator('section[aria-label="ค่าติดตั้ง"] .qe__item').first(), 900);
    await h.type(page.getByPlaceholder('เช่น เหมาจ่าย'), 'เหมาจ่าย รวมเดินสาย');
    await h.type(page.locator('.sheet').getByLabel(/จำนวนเงิน/), '6500', 800);
    await h.tap(page.locator('.sheet').getByRole('button', { name: 'บันทึก' }), 1200);
    await h.scroll(500, 1100); await h.wait(1200);
    await h.tap(byRole('button', 'ถัดไป: สรุปยอด'), 1800);
    await h.scroll(700, 1600); await h.wait(1500);
    await h.tap(byRole('button', 'ส่งลิงก์ลูกค้า'), 2200);

    rec.mark('O8');
    const qid = new URL(page.url()).pathname.split('/')[2];
    const token = await page.evaluate((id) => JSON.parse(localStorage.getItem('studio-ledger-fermat:v1')).quotes.find((q) => q.id === id).token, qid);
    await page.goto(BASE + '/q/' + token); await h.wait(1800);
    await h.scroll(600, 1500); await h.wait(800); await h.scroll(700, 1500); await h.wait(800);
    const [fc2] = await Promise.all([page.waitForEvent('filechooser'), h.tap(byRole('button', 'แนบสลิปการโอนเงิน'), 200)]);
    await fc2.setFiles(__dirname + '/slip.png');
    await page.getByText('ส่งสลิปแล้ว ขอบคุณค่ะ').waitFor(); await h.wait(2200);
    await page.goto(BASE + '/docs'); await h.wait(1400);
    await h.tap(page.getByText('คุณวิภา').first(), 1600);
    await h.scroll(900, 1500); await h.wait(1200);
    await h.tap(byRole('button', 'ยืนยันรับชำระ'), 2200);

    rec.mark('O9');
    const sid = await page.evaluate((id) => JSON.parse(localStorage.getItem('studio-ledger-fermat:v1')).surveys.find((s) => s.quoteId === id).id, qid);
    await page.goto(BASE + `/surveys/${sid}/summary`); await h.wait(1200);
    await h.tap(byRole('button', 'สร้างใบงาน'), 1600);
    await h.scroll(400, 1000); await h.wait(800);
    await h.tap(byRole('button', 'เริ่มงาน'), 1400);
    await h.tap(byRole('button', 'ปิดงาน'), 1500);
    await h.scroll(500, 1200); await h.wait(1200);
    await h.tap(byRole('button', 'ปิดงานและตัดสต็อก'), 2400);
    await h.scroll(400, 1000); await h.wait(1500);

    rec.mark('END');
    await rec.stop(OUT + '/owner.mp4');
  } catch (e) {
    console.error('FAIL', e.message.split('\n')[0]);
    await page.screenshot({ path: OUT + '/owner-fail.png' });
    process.exitCode = 1;
  }
  await browser.close();
})();
