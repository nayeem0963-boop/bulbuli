# Bandwidth and asset audit (pre-production)

## Applied
- **Sound effects load on demand** (`src/utils/sound.js`): the four effects (~370 kB at 256 kbps) were fetched on
  every page load. They are now created on the first sound or first tap/key press. Verified: 0 mp3 requests on
  load, 4 after the first click.
- **`/admin` is its own chunk** (`src/pages/AdminFeedback.jsx` is a lazy wrapper; the dashboard is
  `AdminFeedbackPage.jsx`): 4 kB JS + 3 kB CSS are no longer in the main app chunk.

## Applied with the owner's approval
- Sounds re-encoded 256 kbps -> 96 kbps (370 kB -> 140 kB) and `og-image.png` 289 kB -> 88 kB (visually identical).
  The Phase 3.1 hash manifest and `dist-baseline.txt` (drops `Html`, adds `AdminFeedbackPage`) were updated for them.

- **Home 3D mascot starts after the page loads** (`src/arcade/deferredMount.js`, used in `ArcadeHome.jsx`): the hero
  Mochi pulls three.js + the renderer (~290 kB gzip, more than the rest of the home page). It now mounts after
  window `load` plus an idle moment, and not at all on Data Saver / 2G connections (the placeholder and the "Tap
  Mochi" button stay). Measured: hero visible 444 ms, load 506 ms, three.js requested 536 ms.

- **Supabase library loads on demand** (`src/supabaseClient.js`): the ~215 kB (58 kB gzip) library is no longer in the
  first load. `supabase` is a thin stand-in that imports the real client when a call needs it; `from()/rpc()` chains
  are recorded and sent when awaited, `auth.*` methods load and run at once, `onAuthStateChange` returns its
  subscription immediately, and `auth.getSession()` answers "signed out" without loading when the browser has no saved
  session and the URL has no sign-in result. Verified in a browser against a stub Supabase: a guest landing on the home
  page makes 0 Supabase requests and loads no library chunk; opening a game loads it and the analytics batch is sent;
  a saved session is restored; password sign-in works. If the library chunk cannot be downloaded (offline, or a
  new deploy replaced the file) it retries once, then calls answer with a supabase-style `{ data: null, error }`
  instead of rejecting (checked with the chunk blocked: no page errors, the login form shows a message). Test:
  `src/supabaseClient.test.js`.
- **Math Hero share card is a JPEG** (`public/og/math-hero-card.jpg`, 256 kB instead of the 728 kB PNG; same 1080x1350,
  no banding). `share/math-hero/index.html` points at it (plus `og:image:type`).
- **Clutter removed** (~120 MB of history stays in git, but not in the tree): `_tmp-*.tgz`, `_to_delete/`,
  `_backup-bulbul-runner-2026-10-24.webp`, and two stray build outputs `%TEMP%bulbuli-build-check` / `...check2`
  (286 files).

## Decisions and remaining items
- **`bulbuli.glb` stays.** The production build never requests it (no file in `dist/` references it; Shape Explorer is
  2D), so it costs players nothing. But the Phase 2A review build (`vite.review.config.js`, Sky Science's
  `ExplorerBird`) loads it and its test R1 expects it, so retiring it would break that build. If the review build is
  retired too, delete `public/models/bulbuli.glb`, `src/components/game/BulbuliModel.jsx` and their test lines.
- **Google Fonts left as is** (owner decision).
- Not touched: the four files in `Claude outputs/` (patches and zips); `docs/qa/phase-2a-untouched.sha256` still lists
  the old PNG path (it is not read by any test).

## Checked, no change needed
- `math-hero-mascot-cutout.webp` is fetched once on `/games/math-hero` (an earlier double count was a measuring artefact).
- `arcade-entry` CSS is 203 kB raw / 40 kB gzip: fine. Lazy-loading `Login` / `Dashboard` would save ~8 kB gzip but adds
  chunks (dist-baseline edit) for little gain, so it is left as is.
- Network chatter: no polling or realtime subscriptions in the app. Score saves are debounced (800 ms, at most every 3 s,
  with backoff), analytics are batched (4 s, 25 events, 200-event cap), and favourites/badges/certificates only call
  Supabase for signed-in players. The only `setInterval`s are local game/UI timers.
