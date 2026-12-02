# Bulbuli Game Library Cleanup — Phase 2 Report

## Delivered

- Removed Adventure Run's Free Practice mode and retired Ball Dash after checking its active references. Bouncy Hop, Multiplication Hop, and Letter Hop remain in the library with their game implementations intact.
- Removed Sky Runner's production catalog/registry entry and all seven source files under `src/games/sky-runner/`. The existing Discovery Labs implementation is now titled **Sky Explorer**; catalog and progress ID `sky-science-explorer` remain stable.
- Replaced Shape Lab's catalog experience with **Shape Explorer**, a single 2D SVG/HTML activity. It has Explore, Sort, and Challenge activities with drag/tap sorting, rotation, symmetry, sides/vertices/angles, and quizzes. No Three.js or model import is used by this game. Its route is `/games/shape-explorer`; its `progressId` and internal XP key are `shape-hunt` to continue the historical Shape Hunt record stream. Shape Hunt and Shape Sorting source implementations remain on disk but are no longer registered or discoverable.
- Removed Ball Dash's ten source files under `src/games/ball-dash/`. Its historical XP allowlist ID remains accepted for delayed syncs and old clients.
- Replaced Amazon's GLB fauna with procedural low-poly Three.js geometry. Kept the existing procedural biome terrain and learning/session systems; removed canvas shadow maps for lower rendering cost. Sundarbans, Amazon, and Sahara remain selectable.
- Updated English/Bangla catalog copy, registry labels, route/sitemap references, tests, and QA baselines. No database schema/migration, auth, profile, Supabase, achievement, or shared XP code changes were made.

## Files changed

**Added:** `src/games/shape-explorer/Art.jsx`, `src/games/shape-explorer/index.jsx`, `src/games/shape-explorer/shape-explorer.css`, `docs/bulbuli/GAME-LIBRARY-CLEANUP-REPORT.md`.

**Modified:** `index.html`; `public/sitemap.xml`; `docs/bulbuli/GAME-LIBRARY-CLEANUP-AUDIT.md`; `docs/qa/dist-baseline.txt`; `docs/qa/phase-2a-untouched.sha256`; `src/catalog/learningCatalog.js`; `src/catalog/learningCatalog.test.js`; `src/catalog/ModePicker.jsx`; `src/games/registry.js`; `src/games/README.md`; `src/games/categories.test.js`; `src/games/key-quest/server-award-migration.test.js`; `src/games/discovery-labs/text.js`; `src/games/world-explorer/rendering/AmazonModel.jsx`; `src/games/world-explorer/rendering/AmazonFauna.jsx`; `src/games/world-explorer/rendering/amazonFauna.js`; `src/games/world-explorer/rendering/ExpeditionCanvas.jsx`; `src/games/world-explorer/rendering/WildlifeGallery.jsx`; `src/games/world-explorer/PreviewApp.jsx`; World Explorer fauna/review/isolation tests; `src/games/sky-science/text.js`; buddy and arcade zone docs/tests; `src/learning/store/transactions.js`; `src/learning/tests/untouched.test.js`.

**Deleted:** Seven files from `src/games/sky-runner/` (`Art.jsx`, `index.jsx`, `RunnerCanvas.css`, `RunnerCanvas.jsx`, `SkyRunnerGame.css`, `SkyRunnerGame.jsx`, `text.js`); ten files from `src/games/ball-dash/` (`Art.jsx`, `BallDashGame.jsx`, `BallDashScene.jsx`, `ball-dash.css`, `config.js`, `engine.js`, `engine.test.js`, `index.jsx`, `sfx.js`, `text.js`); fourteen fauna GLBs and fourteen matching license files from `src/games/world-explorer/assets/`; and the now-unused `amazonCapuchinCoat.js` and `amazonOcelotCoat.js` rendering helpers. Shape Hunt and Shape Sorting implementation files were retained.

## Asset and bundle measurements

| Measure | Before | After | Change |
| --- | ---: | ---: | ---: |
| Emitted JavaScript files | 94 | 83 | −11 |
| Emitted JavaScript raw bytes | 3,729,850 B | 3,472,479 B | −257,371 B (−6.9%) |
| Sum of per-file gzip JavaScript bytes | 1,158,404 B | 1,066,160 B | −92,244 B (−8.0%) |
| Initial HTML JavaScript request entries | 3 | 3 | unchanged |
| Initial JavaScript raw bytes | 13,104 B | 13,104 B | unchanged |
| Initial JavaScript gzip bytes | 5,512 B | 5,512 B | unchanged |

Gzip values are summed per emitted JS asset; they are not a single combined transfer size. The production build contains 143 files. `ExpeditionCanvas` fell from 148.41 KB raw / 48.78 KB gzip to 97.79 KB / 33.20 KB. The World Explorer main chunk fell from 315.47 KB / 98.28 KB to 310.26 KB / 96.60 KB.

Removed all 13 Amazon fauna GLBs and one unused orphan GLB: **8,509,764 source bytes saved** (5,516,840 B for the 13 used models and 2,992,924 B for the orphan). The 13 used models had accounted for 5,516,840 B in the old production output; none are emitted now. Shared `public/models/bulbuli.glb` remains at 1,952,520 B. License sidecars were also removed with their model assets.

## Preservation

- No database schema, migration, or historical score/XP row was deleted or rewritten.
- Sky Explorer uses the existing `sky-science-explorer` game/progress ID. The legacy `sky-runner` server award key is retained in its existing transaction mapping for data compatibility.
- Shape Explorer's route ID is new while its stored progression key remains `shape-hunt`; existing Shape Sorting records and implementation remain untouched. The legacy `shape-sorting` and `ball-dash` IDs remain accepted by the XP allowlist for historical clients/syncs.
- Shared `public/models/bulbuli.glb`, player, camera, controls, terrain, learning, session, XP, authentication, profile, and Supabase integrations remain present.

## Validation and open issues

- `npm run lint`: passed (existing Oxlint warnings remain in unrelated VoxelCraft and other files).
- `npm run build`: passed (Vite 8.3.4, 3,138 modules transformed).
- `npm test`: 684 tests; 682 passed, one failed, and one TODO subtest assertion failed.
  - `src/games/math-master/curriculum/curriculum.test.js:11` expects exact equality between `0.00047000000000000004` and `0.00047`. This is unrelated to the library cleanup.
  - `src/learning/tests/xpRules.test.js:91` has a release assertion that expects U1–U7 to be resolved, while the current product XP policy still marks them pending. No XP policy changes were authorized in this cleanup; this remains unresolved.
- Supabase URL/key are absent in the local environment, so cloud XP and account integration could not be exercised against a live service. No manual browser/device playthrough was performed; retained game behavior is covered by the existing automated game tests and production build.
- No changes were committed, pushed, merged, or deployed.
