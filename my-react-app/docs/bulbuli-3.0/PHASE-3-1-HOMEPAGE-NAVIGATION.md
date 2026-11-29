# Bulbuli 3.0 — Phase 3.1 Homepage and Navigation

**Status:** Implementation complete in the local **bulbuli-3-foundation** worktree; not committed, pushed, merged, or deployed.
**Base:** d54bde1a4b72aa363bc759bb4af6f53263a8a4c1 (game-library-cleanup-review)
**Date:** 2026-11-29

## Summary

The existing catalog now assigns every active catalog card one primary home. The home page leads with “Learn. Build. Create.” and four discipline cards, with Discovery Corner shown as a supplemental link. The cards and subject routes use the existing catalog and CatalogTile; game implementations, IDs, launch paths, progress keys, rewards, and persistence were not changed.

The portal stays visible in either of the existing home modes. Robo Studio remains available in its prior mode. Discovery lists Sky Explorer and World Explorer, and links Letter Hop as a supplemental mode without adding another catalog count. World Explorer remains explicitly marked as exploration without XP.

## Activity mapping and derived counts

Counts include each active catalog card once. Multiple modes and supplemental links do not add counts.

| Primary home | Cards | Count |
| --- | --- | ---: |
| Math | Math Hero (three modes), Shape Explorer, Adventure Run (Multiplication Hop and Letter Hop), Math Master | 4 |
| Coding | HTML Architect, Pro Coder, RoboForge | 3 |
| Typing | Sky Typewriter, Key Quest | 2 |
| Creative Design | 3D Game Studio | 1 |
| Discovery (supplemental) | Sky Explorer, World Explorer | 2 |
| **Total active catalog cards** |  | **12** |

Adventure Run is primarily Math because its card has both math and literacy modes. Its Letter Hop mode is separately cross-linked from Discovery, with no additional card count. RoboForge is primarily Coding because its command and sequencing puzzle is computational thinking; its legacy Shapes & Space filter remains unchanged.

## Routes and compatibility

Added direct subject routes: /math, /coding, /typing, /creative-design, and /discovery. They render filtered views of the same catalog through one lightweight subject page. Existing SPA fallback configuration supports direct navigation and refresh.

The existing routes remain declared: /games/*, /play/html-architect, /quiz, /game, and /drive. Existing ?category, ?learn, ?play, mode, and legacy mode handling was retained. No route redirect was added or removed in this phase.

Contract tests cover the new routes, catalog/registry ownership, one-primary-home counts, legacy query helpers and mode links, localized labels, and the subject shell’s lack of game-engine imports.

## Localization and SEO

English and Bangla copy covers the hero, discipline cards, descriptions, counts, Discovery Corner, navigation, accessible labels, and the no-XP exploration note. Subject routes update the document title, description, canonical URL, Open Graph and Twitter metadata, locale, and document language. Root fallback metadata, structured data, the PWA manifest description, and sitemap were updated.

## Performance and bundle isolation

Compared the local Phase 2.8 production artifact with this worktree’s final production build:

| Artifact | Before raw / gzip | After raw / gzip | Change |
| --- | ---: | ---: | ---: |
| arcade-entry JavaScript | 478,539 / 147,161 bytes | 482,148 / 147,607 bytes | +3,609 / +446 bytes |
| arcade-entry CSS | 180,254 / 35,600 bytes | 183,405 / 36,225 bytes | +3,151 / +625 bytes |

The new subject route shares the existing app/catalog entry; it creates no standalone game-engine or renderer chunk. Source-contract checks confirm the subject page imports no game engine or World Explorer renderer. The production build contains 142 files and only one GLB, models/bulbuli.glb (1,952,520 bytes). The build isolation assertion confirms the shared model remains and deleted wildlife models have not returned.

Browser-level request counts and route-transfer sizes were not captured because the host browser could not be made to load this worktree’s preview. The figures above are built-asset measurements, not a browser network trace.

## Validation

- **Catalog, route, and localization focused tests:** passed.
- **Full npm test:** 694 passed, 2 failed, 1 TODO (697 total).
- **Lint:** passed (exit 0); existing lint warnings remain in unrelated files.
- **Production build:** passed (Vite 8.3.4; 3,114 modules transformed).
- **Production bundle isolation assertion:** passed after refreshing docs/qa/dist-baseline.txt for the approved cleanup bundle.
- **Protected-file baseline assertion:** passed using docs/qa/phase-3-1-untouched.sha256.
- **Diff whitespace check:** passed.

The two full-suite failures are the review-build tests R1 and R2. Both builds stop because the nonproduction Phase 2A review screens still import AMAZON_FAUNA_MODELS and AMAZON_MODEL_CREDITS, which are no longer exported by src/games/world-explorer/rendering/amazonFauna.js after the wildlife implementation changed. The production build and its isolation checks pass. I left the review screens untouched in this phase.

The one existing U1–U7 XP-policy TODO remains pending. No XP rules, adapters, database behavior, Supabase schemas, migrations, or historical progress were changed.

## Browser QA and screenshots

No Phase 3.1 visual or functional browser QA was completed, and no screenshots are claimed.

- A fresh tab at the isolated preview’s Vite URL timed out.
- The Vite URL supplied by the owner on port 5174 loaded the older homepage copy and did not represent this worktree.
- A dev server started from this worktree on port 5175 also rendered the older page in the connected browser, so I stopped the server and did not treat that page as evidence.
- Responsive checks at 1440×900, 768×1024, 390×844, and 360×740; direct browser route refresh; keyboard focus; and touch behavior remain unverified.

## Files

**Added**

- src/catalog/SubjectPage.jsx
- src/catalog/subject-page.css
- src/catalog/subjectRoutes.test.js
- docs/qa/phase-3-1-untouched.sha256
- docs/bulbuli-3.0/PHASE-3-1-HOMEPAGE-NAVIGATION.md

**Modified**

- src/catalog/learningCatalog.js — primary homes, Discovery cross-link, derived counts and bilingual discipline metadata.
- src/catalog/learningCatalog.test.js — catalog/registry and count contracts.
- src/arcade/SubjectExplorer.jsx, src/arcade/ArcadeHome.jsx, src/arcade/landing.css, src/arcade/text.js — home portal, four subject cards, Discovery, copy and responsive styles.
- src/App.jsx — subject routes and route-aware metadata.
- index.html, public/manifest.webmanifest, public/sitemap.xml — fallback SEO and PWA metadata.
- src/games/categories.test.js — registry source parsing now supports Windows CRLF.
- src/learning/tests/untouched.test.js — Phase 3.1 protected-file baseline with line-ending normalization.
- docs/qa/dist-baseline.txt — current approved production bundle inventory.

No files were deleted, and no package or database files were changed.

## Remaining risks and next steps

1. The isolated Phase 2A review screens now consume the current procedural wildlife implementation; the R1/R2 review-build assertions and full suite pass with the existing U1–U7 TODO.
2. Run the four viewport sizes and functional browser checks from a host browser that serves this worktree. The provided port 5174 is serving the older checkout.
3. Keep U1–U7 learning XP gated; this phase makes no policy decision.
