// Screenshot helper for visual checks (dev only).
// Usage: node scripts/shot.mjs <baseUrl> <path> <out.png> [owner|staff|none] [width] [height]
// Example: node scripts/shot.mjs http://localhost:5181 /products /tmp/p.png owner 390 844
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const [base, path, out, who = 'owner', w = '390', h = '844'] = process.argv.slice(2);
const KEY = 'studio-ledger-fermat:v1';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(base + '/login');
await page.waitForTimeout(300);
await page.evaluate(([KEY, who]) => {
  const s = JSON.parse(localStorage.getItem(KEY));
  s.sessionUserId = who === 'none' ? undefined : who === 'staff' ? 'u-staff' : 'u-owner';
  localStorage.setItem(KEY, JSON.stringify(s));
}, [KEY, who]);
await page.goto(base + path);
await page.waitForLoadState('networkidle').catch(() => {});
await page.waitForTimeout(500);
await page.screenshot({ path: out, fullPage: true });
if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n'));
await browser.close();
