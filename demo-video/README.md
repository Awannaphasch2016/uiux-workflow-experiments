# Demo walkthrough videos (HyperFrames)

Two client demo videos of the web app in `../app`, made with [HyperFrames](https://github.com/heygen-com/hyperframes):
owner (Admin) and staff. The scenes follow `../docs/user-journeys.md`.

| Step | Command (from this folder) | What it does |
|---|---|---|
| 1 | `cd ../app && npx vite build && npx vite preview --port 4173` | Serve the app locally |
| 2 | `npm run capture` | Playwright drives the app as admin1, staff_bs, staff_lm and writes phone screenshots + `captures/{owner,staff}.json` |
| 3 | `npm run build` | `build.mjs` turns each manifest into a 1920×1080 composition (`owner.html`, `staff.html`) |
| 4 | `npm run lint` | HyperFrames lint |
| 5 | `npm run render:owner` / `npm run render:staff` | Render MP4s into `out/` |

Everything is local: GSAP (`assets/gsap.min.js`) and the fonts (`assets/fonts/`) are bundled, no CDN.
Edit captions in `captures/*.json` (or the shot list in `capture/capture.cjs`) and rebuild.
