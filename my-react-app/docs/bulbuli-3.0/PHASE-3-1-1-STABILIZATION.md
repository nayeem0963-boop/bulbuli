# Bulbuli 3.0 — Phase 3.1.1 Stabilization and Visual Acceptance

**Status:** Source stabilization complete; visual acceptance remains blocked by preview reachability.
**Branch:** `bulbuli-3-foundation`
**Base:** `d54bde1a4b72aa363bc759bb4af6f53263a8a4c1`
**Date:** 2026-11-29

## Summary

Repaired the two controlled Phase 2A review screens that still expected removed GLB metadata exports. Both now use the current procedural fauna catalog. The gallery, species selection, placement notes, orbit controls, and review gate remain; external model and CC BY claims were replaced with accurate procedural-geometry descriptions. No wildlife GLBs or placeholder exports were added.

No production XP rules, adapters, database schemas, migrations, historical progress, or game implementations were changed in this stabilization pass. The prior Phase 3.1 homepage/navigation changes remain in this worktree.

## Changes in this pass

- `dev-preview/phase-2a/PreviewApp.jsx`: replaced stale fauna/credit imports and old file attribution list with the procedural species list and a statement that the active fauna uses source-rendered geometry without external wildlife GLBs.
- `dev-preview/phase-2a/WildlifeGallery.jsx`: now reads `AMAZON_FAUNA_KINDS` and `AMAZON_FAUNA`, labels species from their IDs, and retains its selectable, orbitable species gallery and map placement information.

No files were deleted in this pass. These two screens remain confined to the existing dev/review build entry points; the production isolation test passes.

## Validation

| Check | Result |
| --- | --- |
| Full `npm test` | Exit 0: 697 tests, 696 passed, 0 failed, 1 existing TODO |
| `npm run lint` | Passed (exit 0); existing warnings remain in unrelated files |
| `npm run build` | Passed (Vite 8.3.4; 3,114 modules transformed) |
| `npm run build:review` | Passed (675 modules transformed); existing large-chunk warning remains |
| Focused review, bundle-isolation, protected-file and subject-route tests | 14 passed, 0 failed |
| R1 review build assertion | Passed; review build contains its expected entry/assets |
| R2 review build assertion | Passed; no Supabase credentials/account/XP code, noindex and review banner retained |
| Production bundle isolation | Passed; production output matches the approved file-list baseline and contains no review code |
| Protected shared-file hashes | Passed against `docs/qa/phase-3-1-untouched.sha256` |
| `git diff --check` | Passed; Git printed only existing line-ending normalization notices |
| Obsolete export and deleted GLB source-reference search | No `AMAZON_FAUNA_MODELS` / `AMAZON_MODEL_CREDITS` references remain in `src`, `dev-preview`, or `review`; no deleted wildlife GLB imports were found |

The one TODO is the previously pending U1–U7 XP policy assertion. It remains unchanged and unapproved. Its TODO diagnostic lists the unresolved replay/scope/cap/tier/report-timing requirements; this stabilization did not activate or resolve them.

The production output retains `public/models/bulbuli.glb`; the generated production inventory lists only `models/bulbuli.glb` among GLBs.

## Preview identity and blocker

The production build was generated from this exact worktree. Artifact identity checks found:

- `dist/index.html`: 5,636 bytes, SHA-256 `c3465c7a7f50041e303c036f794a32302c0eb10283d3184041a8c1d4173bb17a`.
- Referenced main entry `dist/assets/main-B8I5cfGr.js`: SHA-256 `abc29dfb18b70177685d6b701516b89db44045626843988c2c0daf62ec60b2bf`.
- The built HTML contains the expected “Bulbuli — Learn. Build. Create.” headline, four-section descriptions, and Discovery Corner text. The cards are client-rendered and were not treated as visually confirmed by static HTML inspection.

For browser verification, a fresh host-context Vite preview process was started from this worktree’s `dist/` using strict port 4191. Vite printed `http://127.0.0.1:4191/`, but a fresh in-app browser navigation to that exact URL returned `net::ERR_CONNECTION_TIMED_OUT` and did not create a page. HTTP probes from the preview execution context also failed for both `127.0.0.1` and `localhost`. I stopped only the exact preview process I had started (PID 23096); port 4191 was clear afterward. I did not use the existing Chrome tabs or infer a loaded page from a screenshot or title.

This leaves the blocker at the local preview/browser network boundary. The build identity is verified, but no successful page response was observed.

## Visual and functional QA

No browser page loaded, so no screenshot or visual/interaction result is claimed. These checks remain outstanding for a reachable hosted preview:

- Homepage at 1440×900, 768×1024, 390×844, and 360×740: layout, mascot/brand, four section cards and counts, Discovery Corner, profile/XP/achievements, buddy, language switch, focus visibility, typography, and overflow.
- Direct subject routes `/math`, `/coding`, `/typing`, `/creative-design`, and `/discovery`, including refresh, localized content, links, and entry-point loading.
- Letter Hop cross-link and World Explorer’s no-XP presentation.
- Runtime confirmation that subject navigation loads no game engine and makes no XP writes.
- Browser network request sizes, route-transfer metrics, console errors, and runtime screenshot evidence.

**Method classification:** automated unit/build/import-graph assertions passed as listed above. Browser automation was attempted but could not reach the preview. No manual browser or physical-device testing was performed.

## Files

**Modified in this stabilization pass:**

- `dev-preview/phase-2a/PreviewApp.jsx`
- `dev-preview/phase-2a/WildlifeGallery.jsx`

The existing Phase 3.1 worktree changes and its report remain present. At the time of this Phase 3.1.1 report, no commit, push, merge, or deployment had been performed. Phase 3.1.2 now authorizes a branch commit and push for hosted owner review; merge and production deployment remain unauthorized. Review the screenshots and interaction checklist on the hosted preview before visual acceptance or release.
