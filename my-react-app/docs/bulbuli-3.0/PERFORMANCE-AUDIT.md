# Bandwidth and asset audit (pre-production)

## Applied
- **Sound effects load on demand** (`src/utils/sound.js`): the four effects (~370 kB at 256 kbps) were fetched on
  every page load. They are now created on the first sound or first tap/key press. Verified: 0 mp3 requests on
  load, 4 after the first click.
- **`/admin` is its own chunk** (`src/pages/AdminFeedback.jsx` is a lazy wrapper; the dashboard is
  `AdminFeedbackPage.jsx`): 4 kB JS + 3 kB CSS are no longer in the main app chunk.

## Proposed, needs the owner's approval (protected by `phase-3-1-untouched.sha256`)
Re-encoded copies are ready (not applied): sounds 256 kbps -> 96 kbps (370 kB -> 140 kB), `og-image.png`
289 kB -> 88 kB (visually identical). Apply by copying over `public/sounds/*.mp3` and `public/og-image.png`, then
updating those hash lines.

## Manual steps remaining
- `public/models/bulbuli.glb` (1.9 MB): re-export with meshopt (no external decoder) or Draco + WebP textures,
  e.g. `gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp`. Loaded on demand only.
- `public/og/math-hero-card.png` (728 kB, 1080x1350): 256-colour quantizing bands the sky gradient. Export as an
  optimized JPEG (~120 kB) and update `share/math-hero/index.html` plus the dist baseline.
- `dist-baseline.txt`: drop `Html-[hash].js`, add `AdminFeedbackPage-[hash].js/.css`.
- Not in the build but in the repo (20 tracked files, ~100 MB): `_tmp-*.tgz`, `_to_delete/`, `_backup-*.webp`.
- Fonts: four Google Fonts families (many weights) load from the CDN; trim weights actually used.
- `supabaseClient` (215 kB, 58 kB gzip) is in the first load because `AuthProvider` needs it for session restore.
