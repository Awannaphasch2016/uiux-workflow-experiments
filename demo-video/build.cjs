// Generates a HyperFrames project per role from the screen recording and its chapter marks.
// Usage: node build.cjs <owner|staff> <recording.mp4> <recording.marks.json> <outDir> <gsap.min.js>
const fs = require('fs');
const path = require('path');
const CH = require('./chapters.cjs');

const [role, mp4, marksFile, outDir, gsapFile] = process.argv.slice(2);
const cfg = CH[role];
if (!cfg || !mp4 || !marksFile || !outDir || !gsapFile) {
  console.error('usage: node build.cjs <owner|staff> <recording.mp4> <marks.json> <outDir> <gsap.min.js>');
  process.exit(1);
}
const { duration: recDur, marks } = JSON.parse(fs.readFileSync(marksFile, 'utf8'));
const INTRO = 4;
const OUTRO = 6;
const TOTAL = +(INTRO + recDur + OUTRO).toFixed(2);
const at = (id) => marks.find((m) => m.id === id)?.t;

const chapters = cfg.chapters.map((c, i) => {
  const s = at(c.id);
  if (s === undefined) throw new Error('missing mark ' + c.id);
  const next = i + 1 < cfg.chapters.length ? at(cfg.chapters[i + 1].id) : at('END') ?? recDur;
  return { ...c, n: i + 1, start: +(INTRO + s).toFixed(2), dur: +(next - s).toFixed(2) };
});
// The first chapter's panel opens with the intro fade so the right side is never blank.
chapters[0].dur = +(chapters[0].dur + (chapters[0].start - INTRO)).toFixed(2);
chapters[0].start = INTRO;

fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true });
fs.copyFileSync(mp4, path.join(outDir, 'assets', 'screen.mp4'));
fs.copyFileSync(gsapFile, path.join(outDir, 'assets', 'gsap.min.js'));
fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify({ id: `studio-ledger-${role}`, name: `Studio Ledger · ${cfg.roleEn}` }, null, 2));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const pad = (n) => String(n).padStart(2, '0');
const total = chapters.length;

const chapterHtml = chapters
  .map(
    (c) => `
      <section id="ch-${c.id}" class="clip chapter" data-start="${c.start}" data-duration="${c.dur}" data-track-index="2">
        <div class="ch-code"><span class="seal"></span>${c.id}<span class="ch-of">· ขั้นที่ ${c.n} จาก ${total}</span></div>
        <h2 class="ch-title">${c.title.split(' ').map((w) => `<span class="nb">${esc(w)}</span>`).join(' ')}</h2>
        <p class="ch-body">${esc(c.body)}</p>
        <div class="ch-chips">${c.chips.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}</div>
      </section>`,
  )
  .join('');

const progressHtml = chapters
  .map((c) => `<div class="seg" id="seg-${c.id}"><span class="seg-bar"></span><span class="seg-label" data-layout-ignore>${pad(c.n)}</span></div>`)
  .join('');

const anim = chapters
  .map(
    (c) => `
      tl.fromTo("#ch-${c.id} .ch-code", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, ${c.start + 0.05});
      tl.fromTo("#ch-${c.id} .ch-title", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, ${c.start + 0.12});
      tl.fromTo("#ch-${c.id} .ch-body", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, ${c.start + 0.24});
      tl.fromTo("#ch-${c.id} .chip", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power2.out" }, ${c.start + 0.38});
      tl.set("#seg-${c.id}", { className: "seg is-on" }, ${c.start});
      tl.set("#seg-${c.id}", { className: "seg is-done" }, ${c.start + c.dur});`,
  )
  .join('');

const html = `<!doctype html>
<html lang="th" data-resolution="landscape">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Thai+Looped:wght@400;500;600&family=Trirong:wght@400;500;600&display=block" rel="stylesheet" />
    <script src="assets/gsap.min.js"></script>
    <style>
      :root {
        --paper: #f2ede3; --sheet: #fbf8f2; --sunk: #e9e2d4; --rule: #dcd3c2; --rule-strong: #b8ac97;
        --ink: #1b2130; --ink-2: #474c57; --ink-3: #6c695f; --seal: #b03a24; --moss: #3d6047;
        --serif: "Trirong", serif; --sans: "IBM Plex Sans Thai Looped", sans-serif; --mono: "IBM Plex Mono", monospace;
      }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: var(--paper); }
      #root { position: relative; width: 1920px; height: 1080px; font-family: var(--sans); color: var(--ink); }
      .seal { display: inline-block; width: 14px; height: 14px; background: var(--seal); }

      .phone { position: absolute; left: 230px; top: 26px; width: 490px; height: 1028px; padding: 14px;
        background: var(--ink); border-radius: 58px; box-shadow: 0 30px 80px rgba(27, 33, 48, .22), 0 6px 18px rgba(27, 33, 48, .18); }
      .phone-screen { position: relative; width: 462px; height: 1000px; border-radius: 44px; overflow: hidden; background: var(--paper); }
      #root video#screen { position: absolute; left: 0; top: 0; width: 462px; height: 1000px; object-fit: cover; }

      .brand { position: absolute; left: 860px; top: 92px; display: flex; align-items: center; gap: 14px;
        font-family: var(--mono); font-size: 20px; letter-spacing: .08em; color: var(--ink-3); text-transform: uppercase; }
      .brand b { color: var(--ink); font-weight: 500; }
      .rule-top { position: absolute; left: 860px; top: 140px; width: 880px; height: 1px; background: var(--rule-strong); }

      .chapter { position: absolute; left: 860px; top: 250px; width: 880px; height: 560px; }
      .ch-code { display: flex; align-items: center; gap: 14px; font-family: var(--sans); font-size: 28px; font-weight: 500; color: var(--seal); }
      .ch-of { color: var(--ink-3); font-weight: 400; font-size: 28px; }
      .ch-title { margin-top: 26px; font-family: var(--serif); font-weight: 500; font-size: 74px; line-height: 1.32; color: var(--ink); text-wrap: balance; }
      .nb { white-space: nowrap; }
      .ch-body { margin-top: 26px; font-size: 33px; line-height: 1.62; color: var(--ink-2); max-width: 860px; }
      .ch-chips { margin-top: 36px; display: flex; flex-wrap: wrap; gap: 14px; }
      .chip { font-size: 24px; line-height: 1; padding: 14px 20px; border: 1.5px solid var(--rule-strong); background: var(--sheet); color: var(--ink); border-radius: 2px; }

      .progress { position: absolute; left: 860px; top: 930px; width: 880px; display: flex; gap: 10px; }
      .seg { flex: 1; display: flex; flex-direction: column; gap: 10px; }
      .seg-bar { height: 5px; background: var(--rule); }
      .seg-label { font-family: var(--mono); font-size: 22px; color: var(--ink-3); }
      .seg.is-on .seg-bar { background: var(--seal); }
      .seg.is-on .seg-label { color: var(--seal); font-weight: 500; }
      .seg.is-done .seg-bar { background: var(--ink); }

      .card { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; background: var(--paper);
        display: flex; flex-direction: column; justify-content: center; padding-left: 230px; }
      .card .eyebrow { display: flex; align-items: center; gap: 16px; font-family: var(--mono); font-size: 24px; letter-spacing: .1em; color: var(--ink-3); text-transform: uppercase; }
      .card h1 { margin-top: 30px; font-family: var(--serif); font-weight: 500; font-size: 150px; line-height: 1.15; }
      .card .sub { margin-top: 26px; font-size: 38px; color: var(--ink-2); }
      .card .role { margin-top: 64px; display: inline-flex; align-self: flex-start; align-items: center; gap: 16px; font-size: 34px; font-weight: 600;
        padding: 18px 28px; border: 2px solid var(--ink); background: var(--sheet); }
      .card .line { margin-top: 18px; font-size: 32px; color: var(--ink-2); }
      .card .url { margin-top: 34px; font-family: var(--mono); font-size: 40px; color: var(--ink); }
      .card .note { margin-top: 70px; font-size: 26px; color: var(--ink-3); }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1920" data-height="1080">
      <div class="phone"><div class="phone-screen">
        <video id="screen" class="clip" src="assets/screen.mp4" muted playsinline data-start="${INTRO}" data-duration="${recDur}" data-media-start="0" data-track-index="1"></video>
      </div></div>

      <div class="brand"><span class="seal"></span><b>Studio Ledger</b> · Bank Studio / Luminos · ${esc(cfg.role)}</div>
      <div class="rule-top"></div>
      ${chapterHtml}
      <div class="progress">${progressHtml}</div>

      <section id="intro" class="clip card" data-start="0" data-duration="${INTRO + 0.6}" data-track-index="5">
        <div class="eyebrow"><span class="seal"></span>Bank Studio / Luminos · เดโมระบบต้นแบบ</div>
        <h1>Studio Ledger</h1>
        <div class="sub">ระบบสต็อก ใบเสนอราคา และงานติดตั้ง ในแอปเดียว</div>
        <div class="role"><span class="seal"></span>${esc(cfg.role)} · ${chapters.length} ขั้นตอน</div>
      </section>

      <section id="outro" class="clip card" data-start="${+(INTRO + recDur - 0.4).toFixed(2)}" data-duration="${OUTRO + 0.4}" data-track-index="5">
        <div class="eyebrow"><span class="seal"></span>ลองใช้งานต้นแบบ</div>
        <h1>Studio Ledger</h1>
        <div class="url">studio-ledger-fermat.vercel.app</div>
        <div class="line">เจ้าของ banky.owner / ledger2569 · พนักงาน staff / staff2569</div>
        <div class="note">ต้นแบบสำหรับรับฟังความเห็น · ข้อมูลทั้งหมดเป็นข้อมูลตัวอย่าง และเก็บไว้ในเบราว์เซอร์ของผู้ใช้แต่ละเครื่อง</div>
      </section>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
      tl.fromTo("#intro .eyebrow", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0.2);
      tl.fromTo("#intro h1", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0.35);
      tl.fromTo("#intro .sub", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0.7);
      tl.fromTo("#intro .role", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 1.0);
      tl.to("#intro", { opacity: 0, duration: 0.6, ease: "power2.inOut" }, ${INTRO});
      tl.fromTo(".phone", { y: 60 }, { y: 0, duration: 0.9, ease: "power3.out" }, ${INTRO - 0.2});
      ${anim}
      tl.fromTo("#outro", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.inOut" }, ${+(INTRO + recDur - 0.4).toFixed(2)});
      tl.fromTo("#outro .url", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, ${+(INTRO + recDur + 0.3).toFixed(2)});
      tl.set({}, {}, ${TOTAL});
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log(`wrote ${outDir}/index.html · ${TOTAL}s · ${chapters.length} chapters`);
