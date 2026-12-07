# Walkthrough demo videos

Two client demo videos of the Studio Ledger prototype, made with [HyperFrames](https://hyperframes.heygen.com):

- `owner` — 9 chapters, O1–O9 in [`docs/user-journeys.md`](../docs/user-journeys.md)
- `staff` — 6 chapters, S1–S6

Each video is a 1920×1080 frame. A real recording of the app plays on the left inside a phone. The chapter title, a short Thai explanation and the requirement tags sit on the right, with a progress bar below.

## How it is made

1. **Record** (`record/`). Playwright drives the production build at a 390×844 phone size with deviceScaleFactor 2.
   - The Chrome DevTools screencast captures sharp 780×1688 frames, and ffmpeg assembles them into an MP4 at 30 fps.
   - The script writes the time of each chapter into `<role>.marks.json`.
   - Requests to `studio-ledger-fermat.vercel.app` are served from the local build, so links in the UI show the deployed address.
   - The page clock is set to a weekday morning in Bangkok.
2. **Compose** (`build.cjs`). This step turns a recording and its marks into a HyperFrames project.
   - The chapter text comes from `chapters.cjs`.
   - GSAP is copied in locally.
3. **Render**: `npx hyperframes render <project> -o <role>.mp4`.

Playwright must be resolvable from `record/` (`npm i -D playwright` there, or a global install).

```bash
cd app && npm run build && npx vite preview --port 5190 --strictPort &   # the app under test
node demo-video/record/assets.cjs                     # sample site photo and DEMO slip
node demo-video/record/owner.cjs <out-dir>            # → <out-dir>/owner.mp4 + owner.marks.json
node demo-video/record/staff.cjs <out-dir>
npm i hyperframes gsap                                # in a scratch folder
node demo-video/build.cjs owner <out-dir>/owner.mp4 <out-dir>/owner.marks.json <project-dir> node_modules/gsap/dist/gsap.min.js
npx hyperframes check <project-dir> && npx hyperframes render <project-dir> -o owner.mp4
```

The sample slip in the recording is stamped "ตัวอย่างสลิป (DEMO)". The site photo is a drawn illustration marked DEMO. All customer names, numbers and amounts are sample data.

## Rendered videos

- [`renders/owner-walkthrough.mp4`](renders/owner-walkthrough.mp4): 2:40, 1920×1080, 9 chapters
- [`renders/staff-walkthrough.mp4`](renders/staff-walkthrough.mp4): 1:26, 1920×1080, 6 chapters

The videos are silent. Add a music bed or voice-over in an editor if the client wants sound.
