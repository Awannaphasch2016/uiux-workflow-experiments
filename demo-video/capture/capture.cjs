// Drives the real app and captures demo screenshots + manifests.
// Usage: node demo-video/capture/capture.cjs [baseUrl]    (app must be served, default http://localhost:4173)
const { chromium, ROOT, path, fs } = require('./lib.cjs');
(async () => {
  const only = process.env.ONLY ? process.env.ONLY.split(',') : ['owner', 'staff'];
  fs.mkdirSync(path.join(ROOT, 'captures'), { recursive: true });
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'cap-'));
  // Fake camera feed (a product box) so the scan screen shows a live viewfinder instead of a camera error.
  const camPage = await (await chromium.launch()).newPage({ viewport: { width: 640, height: 480 } });
  await camPage.goto('file://' + path.join(__dirname, 'camera.html'));
  const camPng = path.join(tmp, 'camera.png'), camFeed = path.join(tmp, 'camera.y4m');
  await camPage.screenshot({ path: camPng }); await camPage.context().browser().close();
  require('child_process').execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', camPng, '-t', '1', '-r', '10', '-pix_fmt', 'yuv420p', '-f', 'yuv4mpegpipe', camFeed]);
  const browser = await chromium.launch({ args: ['--lang=th-TH', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + camFeed] });
  try {
    for (const v of only) {
      console.log('== ' + v);
      const { R, ctx } = await require(`./${v}.cjs`)(browser, tmp);
      R.write();
      if (R.skipped.length) console.log('skipped:', JSON.stringify(R.skipped));
      console.log(`${v}: ${R.scenes.length} scenes`);
      await ctx.close();
    }
  } finally { await browser.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
})().catch((e) => { console.error(e); process.exit(1); });
