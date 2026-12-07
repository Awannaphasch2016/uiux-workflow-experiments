// Renders the two demo images used in the recordings: a site photo and a clearly-marked sample slip.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  await p.setContent(`<body style="margin:0"><div style="width:800px;height:600px;position:relative;overflow:hidden;
    background:linear-gradient(180deg,#d9cdb8 0 22%,#efe6d6 22% 70%,#a88a66 70%)">
    <div style="position:absolute;left:0;right:0;top:128px;height:10px;background:#ffd88a;box-shadow:0 0 60px 30px rgba(255,200,110,.75)"></div>
    <div style="position:absolute;left:90px;top:300px;width:420px;height:150px;background:#5d6b74;border-radius:18px 18px 6px 6px"></div>
    <div style="position:absolute;left:110px;top:270px;width:380px;height:70px;background:#6f7e88;border-radius:14px"></div>
    <div style="position:absolute;left:560px;top:180px;width:150px;height:240px;background:#8fa6b8;border:10px solid #f7f1e6"></div>
    <div style="position:absolute;left:260px;top:470px;width:200px;height:40px;background:#7a5634;border-radius:6px"></div>
    <div style="position:absolute;right:18px;bottom:14px;font:600 22px sans-serif;color:#fff;background:rgba(0,0,0,.45);padding:4px 10px">ภาพประกอบ (DEMO)</div>
  </div></body>`);
  await p.screenshot({ path: __dirname + '/room.png' });
  await p.setViewportSize({ width: 600, height: 900 });
  await p.setContent(`<body style="margin:0;font-family:sans-serif"><div style="width:600px;height:900px;background:#fff;box-sizing:border-box;padding:48px;position:relative">
    <div style="height:90px;background:#2a5d43;color:#fff;font:600 30px sans-serif;display:flex;align-items:center;justify-content:center">โอนเงินสำเร็จ</div>
    <p style="font-size:26px;margin-top:50px">จำนวนเงิน</p><p style="font:700 54px sans-serif;margin:0">31,800.00 บาท</p>
    <p style="font-size:24px;margin-top:50px;color:#555">จาก  นาย ตัวอย่าง ลูกค้า</p>
    <p style="font-size:24px;color:#555">ไปยัง  Luminos Lighting</p>
    <p style="font-size:22px;color:#999;margin-top:60px">เลขที่รายการ DEMO-0000-0000</p>
    <div style="position:absolute;left:40px;right:40px;top:380px;transform:rotate(-18deg);text-align:center;font:800 64px sans-serif;color:rgba(190,30,30,.35);border:6px solid rgba(190,30,30,.35);padding:10px">ตัวอย่างสลิป (DEMO)</div>
  </div></body>`);
  await p.screenshot({ path: __dirname + '/slip.png' });
  await b.close();
})();
