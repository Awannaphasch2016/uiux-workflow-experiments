// CDP-screencast recorder: sharp frames at deviceScaleFactor 2, timestamped, assembled by ffmpeg.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const LOCAL = 'http://localhost:5190';
const BASE = 'https://studio-ledger-fermat.vercel.app';
const TAP_CSS = `
  .__tap{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;
    background:rgba(176,58,36,.28);border:2px solid rgba(176,58,36,.85);pointer-events:none;z-index:2147483647;
    animation:__tapk .6s ease-out forwards}
  @keyframes __tapk{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.4);opacity:0}}`;
const INIT = `(() => {
  const add = () => { const s=document.createElement('style'); s.textContent=${JSON.stringify(TAP_CSS)}; document.head.appendChild(s); };
  if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
  window.addEventListener('pointerdown', (e) => { const d=document.createElement('div'); d.className='__tap';
    d.style.left=e.clientX+'px'; d.style.top=e.clientY+'px'; document.body.appendChild(d); setTimeout(()=>d.remove(),700); }, true);
})();`;

async function open({ width = 390, height = 844, scale = 2 } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, locale: 'th-TH',
    timezoneId: 'Asia/Bangkok', permissions: ['clipboard-read', 'clipboard-write'] });
  await ctx.addInitScript(INIT);
  // Serve the deployed hostname from the identical local production build, so links in the UI show the real address.
  await ctx.route(BASE + '/**', async (route) => {
    const u = new URL(route.request().url());
    const r = await fetch(LOCAL + u.pathname + u.search);
    const headers = {}; r.headers.forEach((v, k) => { if (!/encoding|length/.test(k)) headers[k] = v; });
    await route.fulfill({ status: r.status, headers, body: Buffer.from(await r.arrayBuffer()) });
  });
  // Daytime in Bangkok so timestamps read like a working day.
  await ctx.clock.install({ time: new Date('2026-12-08T10:12:00+07:00') });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', String(e)));
  return { browser, ctx, page };
}

class Rec {
  constructor(page, dir, w, h) { this.page = page; this.dir = dir; this.w = w; this.h = h; this.frames = []; this.marks = []; this.n = 0; }
  async start() {
    fs.rmSync(this.dir, { recursive: true, force: true }); fs.mkdirSync(this.dir, { recursive: true });
    this.cdp = await this.page.context().newCDPSession(this.page);
    this.cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
      const f = path.join(this.dir, `f${String(this.n++).padStart(5, '0')}.jpg`);
      fs.writeFileSync(f, Buffer.from(data, 'base64'));
      this.frames.push({ f, t: metadata.timestamp });
      try { await this.cdp.send('Page.screencastFrameAck', { sessionId }); } catch {}
    });
    await this.cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: this.w, maxHeight: this.h, everyNthFrame: 1 });
    await this.page.waitForTimeout(300);
    this.t0 = this.frames.length ? this.frames[0].t : Date.now() / 1000;
  }
  mark(id) { const t = Date.now() / 1000 - this.t0; this.marks.push({ id, t: +t.toFixed(2) }); console.log('mark', id, t.toFixed(1)); }
  async stop(out) {
    await this.page.waitForTimeout(400);
    const tEnd = Date.now() / 1000;
    await this.cdp.send('Page.stopScreencast');
    const fr = this.frames.filter((x) => x.t >= this.t0);
    let list = '';
    for (let i = 0; i < fr.length; i++) {
      const d = Math.max(0.001, (i + 1 < fr.length ? fr[i + 1].t : tEnd) - fr[i].t);
      list += `file '${fr[i].f}'\nduration ${d.toFixed(4)}\n`;
    }
    list += `file '${fr[fr.length - 1].f}'\n`;
    fs.writeFileSync(path.join(this.dir, 'list.txt'), list);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(this.dir, 'list.txt'),
      '-vf', `fps=30,scale=${this.w}:${this.h}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-movflags', '+faststart', out]);
    const dur = tEnd - this.t0;
    fs.writeFileSync(out.replace(/\.mp4$/, '.marks.json'), JSON.stringify({ duration: +dur.toFixed(2), marks: this.marks }, null, 2));
    console.log('wrote', out, dur.toFixed(1) + 's', fr.length, 'frames');
  }
}

// Human-paced helpers
const H = (page) => ({
  wait: (ms) => page.waitForTimeout(ms),
  async tap(loc, after = 900) { if (process.env.DBG) console.log('  tap', String(loc)); await loc.waitFor({ state: 'visible', timeout: 8000 }); await loc.scrollIntoViewIfNeeded(); await page.waitForTimeout(250); await loc.click(); await page.waitForTimeout(after); },
  async type(loc, text, after = 500) { if (process.env.DBG) console.log('  type', String(loc)); await loc.waitFor({ state: 'visible', timeout: 8000 }); await loc.click(); await loc.press('Control+a'); await loc.pressSequentially(text, { delay: 70 }); await page.waitForTimeout(after); },
  async scroll(dy, ms = 900) { await page.mouse.move(195, 420); const steps = 12; for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await page.waitForTimeout(ms / steps); } await page.waitForTimeout(300); },
  async top() { await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await page.waitForTimeout(600); },
});

module.exports = { open, Rec, H, BASE };
