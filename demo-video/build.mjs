// Builds a HyperFrames composition (owner.html / staff.html) from a capture manifest.
// Usage: node build.mjs owner   → reads captures/owner.json, writes owner.html
import { readFileSync, writeFileSync } from 'node:fs';

const video = process.argv[2] || 'owner';
const manifest = JSON.parse(readFileSync(`captures/${video}.json`, 'utf8'));

const LABEL = {
  owner: { th: 'มุมมองเจ้าของร้าน', en: 'Owner walkthrough' },
  staff: { th: 'มุมมองพนักงาน', en: 'Staff walkthrough' },
}[video] ?? { th: video, en: video };

// Timing (seconds)
const INTRO = 4.5, CHAPTER = 2.6, SCENE = 4.4, TAP_EXTRA = 0.8, OUTRO = 6, XF = 0.35;

// Phone geometry: app viewport 390x844 CSS px shown at scale K.
const VW = 390, VH = 844, K = 880 / VH;
const SW = Math.round(VW * K), SH = 880, BEZEL = 14;
const PHONE_W = SW + BEZEL * 2, PHONE_H = SH + BEZEL * 2;
const PHONE_X = 1440 - PHONE_W / 2, PHONE_Y = (1080 - PHONE_H) / 2;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r2 = (n) => Math.round(n * 100) / 100;

// ---- schedule ----
const chapters = manifest.chapters;
const chapterIndex = Object.fromEntries(chapters.map((c, i) => [c.id, i]));
let t = INTRO;
const plan = []; // {kind:'chapter'|'scene', start, dur, ...}
let lastChapter = null;
manifest.scenes.forEach((s, i) => {
  if (s.chapter !== lastChapter) {
    plan.push({ kind: 'chapter', start: t, dur: CHAPTER, chapter: chapters[chapterIndex[s.chapter]] });
    t += CHAPTER;
    lastChapter = s.chapter;
  }
  const dur = SCENE + (s.tap ? TAP_EXTRA : 0) + Math.max(0, (s.captionTh.length - 30) * 0.03);
  plan.push({ kind: 'scene', start: t, dur, scene: s, n: i + 1, firstInChapter: plan.at(-1).kind === 'chapter' });
  t += dur;
});
const SCENES_END = t;
const TOTAL = r2(SCENES_END + OUTRO);
const scenes = plan.filter((p) => p.kind === 'scene');
const total = scenes.length;

// ---- markup ----
const chips = chapters.map((c) => `<span class="chip">${esc(c.id)}<i class="chip-on" id="chip-${c.id}">${esc(c.id)}</i></span>`).join('');
const shots = scenes.map((p, i) => `<img class="shot" id="shot-${i}" src="${esc(p.scene.image)}" alt="" />`).join('\n          ');
const taps = scenes.map((p, i) => {
  const b = p.scene.tap;
  if (!b) return '';
  const x = r2(b.x * K), y = r2(b.y * K), w = r2(b.w * K), h = r2(b.h * K);
  const cx = r2(x + w / 2), cy = r2(y + h / 2);
  return `<div class="hl" id="hl-${i}" style="left:${x - 6}px;top:${y - 6}px;width:${w + 12}px;height:${h + 12}px"></div>
          <div class="ripple" id="rp-${i}" style="left:${cx - 40}px;top:${cy - 40}px"></div>
          <div class="finger" id="fg-${i}" style="left:${cx - 22}px;top:${cy - 22}px"></div>`;
}).join('\n          ');
const caps = scenes.map((p, i) => {
  const c = chapters[chapterIndex[p.scene.chapter]];
  return `<div class="cap" id="cap-${i}">
        <div class="cap-tag">${esc(c.id)} · ${esc(c.titleTh)} <span>${esc(c.titleEn)}</span></div>
        <h2 class="cap-th">${esc(p.scene.captionTh)}</h2>
        <p class="cap-en">${esc(p.scene.captionEn)}</p>
        <div class="cap-n">${String(p.n).padStart(2, '0')} / ${String(total).padStart(2, '0')}</div>
      </div>`;
}).join('\n      ');
const cards = plan.filter((p) => p.kind === 'chapter').map((p, i) => `<div class="card" id="card-${i}">
      <div class="card-k">บทที่ ${i + 1} / ${chapters.length} · ${esc(p.chapter.id)}</div>
      <h2 class="card-th">${esc(p.chapter.titleTh)}</h2>
      <p class="card-en">${esc(p.chapter.titleEn)}</p>
    </div>`).join('\n    ');

// ---- timeline ----
const tl = [];
const add = (s) => tl.push(s);
// intro
add(`tl.fromTo('#intro .i-mark', { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'back.out(1.6)' }, 0.2);`);
add(`tl.fromTo('#intro .i-line', { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.18, ease: 'power3.out' }, 0.5);`);
add(`tl.to('#intro', { autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, ${r2(INTRO - 0.45)});`);
add(`tl.set('#stage', { autoAlpha: 1 }, ${r2(INTRO - 0.05)});`);
add(`tl.fromTo('#bar', { scaleX: 0 }, { scaleX: 1, duration: ${r2(SCENES_END - INTRO)}, ease: 'none' }, ${INTRO});`);

let cardI = 0;
plan.forEach((p) => {
  const s = r2(p.start), e = r2(p.start + p.dur);
  if (p.kind === 'chapter') {
    const id = `#card-${cardI++}`;
    add(`tl.fromTo('${id}', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' }, ${s});`);
    add(`tl.fromTo('${id} .card-th', { y: 30 }, { y: 0, duration: 0.6, ease: 'power3.out' }, ${s});`);
    add(`tl.fromTo('${id} .card-en, ${id} .card-k', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, ${r2(s + 0.25)});`);
    add(`tl.to('${id}', { autoAlpha: 0, duration: 0.35, ease: 'power1.in' }, ${r2(e - 0.35)});`);
    chapters.forEach((c) => {
      const on = c.id === p.chapter.id;
      add(`tl.set('#chip-${c.id}', { autoAlpha: ${on ? 1 : 0} }, ${s});`);
    });
    return;
  }
  const i = scenes.indexOf(p);
  // screenshot: fade in over the previous one (instant if behind a chapter card)
  if (p.firstInChapter) add(`tl.set('#shot-${i}', { autoAlpha: 1 }, ${r2(s - 0.4)});`);
  else add(`tl.fromTo('#shot-${i}', { autoAlpha: 0 }, { autoAlpha: 1, duration: ${XF}, ease: 'power1.inOut' }, ${s});`);
  add(`tl.set('#shot-${i}', { autoAlpha: 0 }, ${r2(e + XF + 0.05)});`);
  // caption
  add(`tl.fromTo('#cap-${i}', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' }, ${r2(s + 0.1)});`);
  add(`tl.to('#cap-${i}', { autoAlpha: 0, y: -12, duration: 0.3, ease: 'power1.in' }, ${r2(e - 0.3)});`);
  // tap target: highlight, then a press
  if (p.scene.tap) {
    const press = r2(e - 1.3);
    add(`tl.fromTo('#hl-${i}', { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, ${r2(s + 1.2)});`);
    add(`tl.fromTo('#fg-${i}', { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 0.9, scale: 1, duration: 0.4, ease: 'power2.out', immediateRender: false }, ${r2(press - 0.45)});`);
    add(`tl.to('#fg-${i}', { scale: 0.82, duration: 0.12, yoyo: true, repeat: 1 }, ${press});`);
    add(`tl.fromTo('#rp-${i}', { autoAlpha: 0.55, scale: 0.2 }, { autoAlpha: 0, scale: 1.9, duration: 0.75, ease: 'power2.out', immediateRender: false }, ${press});`);
    add(`tl.to('#hl-${i}, #fg-${i}', { autoAlpha: 0, duration: 0.25 }, ${r2(e - 0.2)});`);
  }
});
// outro
add(`tl.fromTo('#outro', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, ${r2(SCENES_END)});`);
add(`tl.fromTo('#outro .o-line', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.15, ease: 'power3.out' }, ${r2(SCENES_END + 0.3)});`);
add(`tl.set('#stage', { autoAlpha: 0 }, ${r2(SCENES_END + 0.5)});`);

const html = `<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>Bank Studio · Luminos — ${esc(LABEL.en)}</title>
    <link rel="stylesheet" href="assets/fonts.css" />
    <script src="assets/gsap.min.js"></script>
    <style>
      :root { --paper:#f2ede3; --sheet:#fbf8f2; --sunk:#e9e2d4; --rule:#dcd3c2; --rule-strong:#b8ac97; --ink:#1b2130; --ink-2:#474c57; --ink-3:#6c695f; --seal:#b03a24; --moss:#3d6047; --ochre:#8c5a0e; --ochre-tint:#f3e7cf; --on-ink:#fbf8f2;
        --serif:'Trirong', serif; --sans:'IBM Plex Sans Thai Looped', sans-serif; --mono:'IBM Plex Mono', 'IBM Plex Sans Thai Looped', monospace; }
      * { margin:0; padding:0; box-sizing:border-box; }
      html, body { width:1920px; height:1080px; overflow:hidden; background:var(--paper); font-family:var(--sans); color:var(--ink); }
      #root { position:relative; width:1920px; height:1080px; overflow:hidden; background:var(--paper); }
      .clip, .layer { position:absolute; inset:0; }
      .shot, .cap, .hl, .ripple, .finger, .card, #stage, #outro { opacity:0; visibility:hidden; }
      .grain { position:absolute; inset:0; background:
          radial-gradient(1200px 700px at 78% 50%, rgba(233,226,212,.9), rgba(242,237,227,0) 70%),
          linear-gradient(90deg, transparent 0 1039px, var(--rule) 1039px 1040px, transparent 1040px); }

      /* intro */
      #intro { display:flex; flex-direction:column; justify-content:center; padding:0 180px; z-index:30; background:var(--paper); }
      .i-mark { width:120px; height:120px; border-radius:50%; border:3px solid var(--seal); display:grid; place-items:center; margin-bottom:56px; }
      .i-mark span { width:96px; height:96px; border-radius:50%; background:var(--seal); color:var(--on-ink); display:grid; place-items:center; font:600 34px/1 var(--serif); }
      .i-kicker { font:500 26px/1 var(--mono); letter-spacing:.18em; color:var(--ink-3); text-transform:uppercase; }
      .i-title { font:600 112px/1.15 var(--serif); margin:28px 0 20px; }
      .i-sub { font:400 40px/1.5 var(--sans); color:var(--ink-2); }
      .i-label { margin-top:56px; display:inline-flex; gap:20px; align-items:baseline; font:600 34px/1 var(--sans); color:var(--ochre); border-top:2px solid var(--rule-strong); padding-top:28px; width:max-content; }
      .i-label em { font:400 28px/1 var(--mono); font-style:normal; color:var(--ink-3); }

      /* stage */
      #stage { z-index:10; }
      .brand { position:absolute; left:140px; top:84px; font:500 22px/1 var(--mono); letter-spacing:.18em; color:var(--ink-3); text-transform:uppercase; }
      .brand b { color:var(--seal); font-weight:500; }
      .cap { position:absolute; left:140px; top:250px; width:820px; }
      .cap-tag { font:600 28px/1.4 var(--sans); color:var(--seal); margin-bottom:28px; }
      .cap-tag span { font:400 24px/1 var(--mono); color:var(--ink-3); margin-left:10px; }
      .cap-th { font:600 66px/1.38 var(--serif); color:var(--ink); }
      .cap-en { margin-top:28px; font:400 32px/1.45 var(--sans); color:var(--ink-3); max-width:760px; }
      .cap-n { position:absolute; top:-150px; right:0; font:500 22px/1 var(--mono); color:var(--ink-3); letter-spacing:.1em; }
      .progress { position:absolute; left:140px; bottom:92px; width:820px; }
      .chips { display:flex; gap:10px; margin-bottom:22px; }
      .chip { font:500 22px/1 var(--mono); color:var(--ink-3); border:1.5px solid var(--rule-strong); border-radius:999px; padding:10px 16px; }
      .chip { position:relative; }
      .chip-on { position:absolute; inset:-1.5px; border-radius:999px; font-style:normal; display:grid; place-items:center; color:var(--on-ink); background:var(--ink); opacity:0; visibility:hidden; }
      .track { height:4px; background:var(--rule); border-radius:2px; overflow:hidden; }
      #bar { height:100%; background:var(--seal); transform-origin:0 50%; }
      .phone { position:absolute; left:${PHONE_X}px; top:${PHONE_Y}px; width:${PHONE_W}px; height:${PHONE_H}px; border-radius:60px; background:var(--ink); padding:${BEZEL}px;
        box-shadow: 0 50px 90px -30px rgba(27,33,48,.45), 0 0 0 2px #2c3345 inset; }
      .screen { position:relative; width:${SW}px; height:${SH}px; border-radius:46px; overflow:hidden; background:var(--sheet); }
      .shot { position:absolute; left:0; top:0; width:${SW}px; height:${SH}px; }
      .hl { position:absolute; border:4px solid var(--seal); border-radius:16px; box-shadow:0 0 0 9999px rgba(27,33,48,.16); }
      .ripple { position:absolute; width:80px; height:80px; border-radius:50%; background:var(--seal); }
      .finger { position:absolute; width:44px; height:44px; border-radius:50%; background:rgba(251,248,242,.85); border:3px solid var(--seal); box-shadow:0 6px 16px rgba(27,33,48,.35); }

      /* chapter cards */
      .card { position:absolute; inset:0; z-index:20; background:var(--ink); color:var(--on-ink); display:flex; flex-direction:column; justify-content:center; padding:0 180px; }
      .card-k { font:500 28px/1 var(--mono); letter-spacing:.14em; color:var(--ochre-tint); }
      .card-th { font:600 128px/1.25 var(--serif); margin:36px 0 18px; }
      .card-en { font:400 44px/1.3 var(--sans); color:var(--rule-strong); }

      /* outro */
      #outro { z-index:25; background:var(--ink); color:var(--on-ink); display:flex; flex-direction:column; justify-content:center; padding:0 180px; }
      .o-title { font:600 96px/1.25 var(--serif); }
      .o-sub { font:400 40px/1.5 var(--sans); color:var(--rule-strong); margin-top:18px; }
      .o-grid { display:flex; gap:80px; margin-top:72px; border-top:2px solid #3a4152; padding-top:44px; }
      .o-k { font:500 24px/1 var(--mono); letter-spacing:.14em; color:var(--ochre-tint); text-transform:uppercase; margin-bottom:18px; }
      .o-v { font:500 34px/1.6 var(--mono); }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1920" data-height="1080">
      <div class="clip" id="scene" data-start="0" data-duration="${TOTAL}" data-track-index="0">
        <div class="grain"></div>

        <div class="layer" id="stage">
          <div class="brand"><b>●</b> Bank Studio · Luminos — ${esc(LABEL.th)}</div>
      ${caps}
          <div class="progress"><div class="chips">${chips}</div><div class="track"><div id="bar"></div></div></div>
          <div class="phone"><div class="screen">
          ${shots}
          ${taps}
          </div></div>
        </div>

    ${cards}

        <div class="layer" id="intro">
          <div class="i-mark"><span>BL</span></div>
          <div class="i-line i-kicker">Demo · ระบบหลังร้าน</div>
          <h1 class="i-line i-title">Bank Studio · Luminos</h1>
          <p class="i-line i-sub">สต็อกสินค้า ยอดขาย ใบเสนอราคา และงานติดตั้ง ในระบบเดียว</p>
          <div class="i-line i-label">${esc(LABEL.th)} <em>${esc(LABEL.en)}</em></div>
        </div>

        <div class="layer" id="outro">
          <h2 class="o-line o-title">ใช้ได้ทั้งมือถือและคอมพิวเตอร์</h2>
          <p class="o-line o-sub">Works on phone and desktop — one system for both businesses.</p>
          <div class="o-line o-grid">
            <div><div class="o-k">ทดลองใช้ · Try it</div><div class="o-v">bank-studio-luminos-serene.vercel.app</div></div>
            <div><div class="o-k">บัญชีทดลอง · Demo accounts</div><div class="o-v">admin1 · staff_bs · staff_lm<br/>รหัสผ่าน demo1234</div></div>
          </div>
        </div>
      </div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
      ${tl.join('\n      ')}
      window.__timelines['main'] = tl;
    </script>
  </body>
</html>
`;

writeFileSync(`${video}.html`, html);
console.log(`${video}.html: ${total} scenes, ${chapters.length} chapters, ${TOTAL}s`);
