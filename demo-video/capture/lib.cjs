// Shared helpers for the demo capture script.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.argv[2] || process.env.BASE_URL || 'http://localhost:4173';
const VW = 390, VH = 844;
const NO_ANIM = '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important;scroll-behavior:auto!important}';

async function newCtx(browser) {
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, locale: 'th-TH', timezoneId: 'Asia/Bangkok', acceptDownloads: true });
  await ctx.addInitScript((css) => {
    const add = () => { const s = document.createElement('style'); s.textContent = css; (document.head || document.documentElement).appendChild(s); };
    if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
  }, NO_ANIM);
  return ctx;
}

class Recorder {
  constructor(video, chapters) {
    this.video = video; this.chapters = chapters; this.scenes = []; this.skipped = [];
    this.dir = path.join(ROOT, 'captures', video);
    fs.rmSync(this.dir, { recursive: true, force: true });
    fs.mkdirSync(this.dir, { recursive: true });
  }
  /** target: Locator | null (tap box), scroll: Locator to bring into view first (defaults to target) */
  async shot(page, { id, chapter, th, en, target = null, scroll = undefined, center = true, settle = 150, top = false, toasts = false }) {
    if (top) await page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('*').forEach((e) => { if (e.scrollTop) e.scrollTop = 0; }); });
    await page.evaluate((keep) => document.querySelectorAll('.ui-toasts').forEach((e) => { e.style.display = keep ? '' : 'none'; }), toasts);
    const sc = scroll === undefined ? target : scroll;
    if (sc) {
      await sc.first().evaluate((e, c) => e.scrollIntoView({ block: c ? 'center' : 'nearest' }), center).catch(() => {});
    }
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(settle);
    let tap = null;
    if (target) {
      const b = await target.first().boundingBox().catch(() => null);
      if (b) {
        const x = Math.max(0, Math.round(b.x)), y = Math.max(0, Math.round(b.y));
        const w = Math.min(VW, Math.round(b.x + b.width)) - x, h = Math.min(VH, Math.round(b.y + b.height)) - y;
        if (w > 0 && h > 0) tap = { x, y, w, h };
      }
      if (!tap) console.warn(`  ! no tap box for ${id}`);
    }
    const n = String(this.scenes.length + 1).padStart(2, '0');
    const file = `${n}-${id}.png`;
    await page.screenshot({ path: path.join(this.dir, file), fullPage: false });
    this.scenes.push({ id, chapter, captionTh: th, captionEn: en, image: `captures/${this.video}/${file}`, tap });
    console.log(`  [${this.video}] ${file}  tap=${tap ? JSON.stringify(tap) : 'null'}`);
  }
  skip(id, why) { this.skipped.push({ id, why }); console.warn(`  SKIP ${id}: ${why}`); }
  write() {
    fs.writeFileSync(path.join(ROOT, 'captures', `${this.video}.json`), JSON.stringify({ video: this.video, chapters: this.chapters, scenes: this.scenes }, null, 2));
  }
}

async function login(page, user, pw = 'demo1234') {
  await page.goto(BASE + '/login');
  await page.getByLabel(/ชื่อผู้ใช้/).fill(user);
  await page.getByLabel(/รหัสผ่าน/).fill(pw);
}
async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(150);
}
const go = async (page, p) => { await page.goto(BASE + p); await settle(page); };
const readDB = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('bsl-db-v1')));

/** Generated PNG "transfer slip" via a throwaway page. Returns a file path. */
async function makeImage(browser, file, { title, lines, color = '#1f7a4d', w = 600, h = 800 }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'th-TH' });
  const p = await ctx.newPage();
  await p.setContent(`<body style="margin:0;font-family:'Noto Sans Thai','Sarabun',sans-serif;background:#f4f6f8"><div style="margin:0;padding:40px;height:${h - 80}px;background:linear-gradient(#fff,#eef2f5)"><div style="background:${color};color:#fff;padding:20px;border-radius:12px;font-size:34px">${title}</div><div style="margin-top:30px;font-size:26px;line-height:1.9;color:#223">${lines.map((l) => `<div>${l}</div>`).join('')}</div></div></body>`);
  await p.screenshot({ path: file });
  await ctx.close();
  return file;
}

module.exports = { BASE, VW, VH, ROOT, newCtx, Recorder, login, go, settle, readDB, makeImage, chromium, path, fs };
