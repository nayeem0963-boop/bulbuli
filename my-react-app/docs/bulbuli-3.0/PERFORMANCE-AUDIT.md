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

## Manual steps remaining
- `public/models/bulbuli.glb` (1.9 MB): re-export with meshopt (no external decoder) or Draco + WebP textures,
  e.g. `gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp`. Loaded on demand only.
- `public/og/math-hero-card.png` (728 kB, 1080x1350): 256-colour quantizing bands the sky gradient. Export as an
  optimized JPEG (~120 kB) and update `share/math-hero/index.html` plus the dist baseline.
- Not in the build but in the repo (20 tracked files, ~100 MB): `_tmp-*.tgz`, `_to_delete/`, `_backup-*.webp`.
- Fonts: four Google Fonts families (many weights) load from the CDN; trim weights actually used.
- `supabaseClient` (215 kB, 58 kB gzip) is in the first load because `AuthProvider` needs it for session restore.

## Checked, no change needed
- `math-hero-mascot-cutout.webp` is fetched once on `/games/math-hero` (an earlier double count was a measuring artefact).
- `arcade-entry` CSS is 203 kB raw / 40 kB gzip: fine. Lazy-loading `Login` / `Dashboard` would save ~8 kB gzip but adds
  chunks (dist-baseline edit) for little gain, so it is left as is.
- Network chatter: no polling or realtime subscriptions in the app. Score saves are debounced (800 ms, at most every 3 s,
  with backoff), analytics are batched (4 s, 25 events, 200-event cap), and favourites/badges/certificates only call
  Supabase for signed-in players. The only `setInterval`s are local game/UI timers.
