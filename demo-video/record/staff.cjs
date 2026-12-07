const { open, Rec, H, BASE } = require('./lib.cjs');
const OUT = process.argv[2] || __dirname + '/out';
(async () => {
  const { browser, page } = await open();
  const h = H(page);
  const rec = new Rec(page, OUT + '/frames-staff', 780, 1688);
  const byRole = (r, n) => page.getByRole(r, { name: n });
  const nav = (t) => page.locator('.navbar a').filter({ hasText: t });
  try {
    await page.goto(BASE + '/login'); await page.evaluate(() => localStorage.clear()); await page.goto(BASE + '/login');
    await page.getByLabel('ชื่อผู้ใช้').waitFor();
    await rec.start();

    rec.mark('S1');
    await h.wait(1000);
    await h.type(page.getByLabel('ชื่อผู้ใช้'), 'staff');
    await h.type(page.getByLabel('รหัสผ่าน'), 'staff2569');
    await h.tap(byRole('button', 'เข้าสู่ระบบ'), 1800);
    await h.scroll(420, 1200); await h.wait(1200); await h.scroll(-420, 800); await h.wait(500);

    rec.mark('S2');
    await h.tap(nav('สแกน'), 1400);
    await h.type(page.getByPlaceholder('เช่น E27-9W-WW'), 'BS-E27-09W', 600);
    await h.tap(byRole('button', 'ค้นหา'), 1400);
    await h.tap(page.getByRole('link', { name: 'ขาย/ตัดสต็อก' }), 1200);
    await h.tap(page.locator('.segmented__opt').filter({ hasText: 'หน้าร้าน' }), 800);
    await h.tap(page.locator('.stepper button[aria-label="เพิ่ม"]').first(), 450);
    await h.tap(page.locator('.stepper button[aria-label="เพิ่ม"]').first(), 900);
    await h.scroll(500, 1100); await h.wait(1800);
    await h.tap(byRole('button', 'บันทึกการขาย'), 1800);

    rec.mark('S3');
    await page.goto(BASE + '/scan'); await h.wait(1000);
    await h.type(page.getByPlaceholder('เช่น E27-9W-WW'), 'BS-E27-12W', 600);
    await h.tap(byRole('button', 'ค้นหา'), 1300);
    await h.tap(page.getByRole('link', { name: 'รับเข้า', exact: true }), 1300);
    await h.type(page.locator('.stepper input').first(), '48', 900);
    await h.scroll(400, 1000); await h.wait(1500);
    await h.tap(byRole('button', 'บันทึกรับเข้า'), 1800);

    rec.mark('S4');
    await page.goto(BASE + '/products'); await h.wait(900);
    await h.type(page.getByPlaceholder('ค้นหาชื่อหรือ SKU'), 'E27', 900);
    await h.tap(page.getByText('หลอด LED E27 12W Warm White').first(), 1300);
    await h.scroll(420, 1100); await h.wait(1800); await h.scroll(-420, 700);

    rec.mark('S5');
    await page.goto(BASE + '/'); await h.wait(700);
    await h.tap(nav('รายงาน'), 1800);
    await h.scroll(450, 1200); await h.wait(1500); await h.scroll(-450, 700);

    rec.mark('S6');
    await h.tap(nav('หน้าหลัก'), 1000);
    await h.tap(page.getByLabel('เลือกคลัง'), 900);
    await h.tap(page.locator('.sheet-list button').filter({ hasText: 'Luminos' }), 1300);
    await h.tap(page.getByRole('link', { name: 'ใบงาน/หน้างาน' }), 1300);
    await h.tap(page.locator('[role=tab], .segmented__opt').filter({ hasText: 'ใบงานติดตั้ง' }).first(), 1100);
    await h.tap(page.getByText(/JB-2569-041/).first(), 1500);
    await h.scroll(450, 1200); await h.wait(1000);
    await h.tap(byRole('button', 'เริ่มงาน'), 1400);
    await h.tap(byRole('button', 'ปิดงาน'), 1500);
    await h.scroll(500, 1200); await h.wait(1200);
    await h.tap(byRole('button', 'ปิดงานและตัดสต็อก'), 2400);
    await h.scroll(400, 1000); await h.wait(1500);

    rec.mark('END');
    await rec.stop(OUT + '/staff.mp4');
  } catch (e) {
    console.error('FAIL', e.message.split('\n')[0]);
    await page.screenshot({ path: OUT + '/staff-fail.png' });
    process.exitCode = 1;
  }
  await browser.close();
})();
