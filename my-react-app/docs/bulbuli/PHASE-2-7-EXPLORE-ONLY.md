# Bulbuli — Phase 2.7 Explore-only Mode

**Status: implemented and validated for a controlled preview.** World Explorer’s active catalog route now opens an XP-free exploration mode. The existing learning implementation remains in source but is not reachable through the production registry. U1–U7, reviewer configuration, XP policy values, database schemas, and historical progress were not changed. No commit, push, merge, or deployment was made.

## Architecture changes

- The `world-explorer` registry entry now dynamically imports `world-explorer-live/explore-only.jsx` instead of the gated live learning entry. This separates the shipped exploration route from the future learning route at the module boundary.
- The Explore-only view offers Sundarbans, Amazon Rainforest, and Sahara with English and Bangla labels and an explicit “No XP” notice. It reuses the existing `BIOMES`, player/camera controller, keyboard input, touch gestures, and lazy `ExpeditionCanvas`.
- `ExpeditionCanvas` gained `showStations` (default `true` for the preserved learning experience). Explore-only passes `false`; the renderer does not create station markers. Its screen has no journal, learning station, report, completion, or XP actions.
- A responsive touch pad writes only to the existing movement input ref. It provides directional movement, flight/landing, and camera-turn controls. The existing gesture surface remains available on coarse pointers.
- Expedition metadata was moved into `world-explorer/biomes/expeditions.js`, which has no learning copy. The learning screen continues to import the same `EXPEDITIONS` export through `world-explorer/text.js`.
- Switching to the biome menu unmounts the canvas. Selecting a new biome mounts the same shared canvas keyed by biome; React Three Fiber handles scene teardown. No second scene implementation or new dependency was added.
- The old `world-explorer-live/index.jsx` and its server adapter remain intact as the gated learning implementation. Only its comments were clarified. It is not linked from the active route.

## XP isolation and progress safety

Evidence:

1. The Explore-only entry’s static import graph reaches no `src/learning/`, XP writer, Supabase, achievement, or badge module. It reaches the shared `ExpeditionCanvas`, `ExplorerController`, biome maps, and procedural Amazon fauna.
2. The production registry graph reaches `explore-only.jsx` and excludes `world-explorer-live/index.jsx`, `liveServer.js`, `createLiveAdapter`, `APPROVED_PRODUCT_POLICY`, and learning transactions.
3. Production-build isolation assertions verify the live World Explorer learning database and adapter/policy markers are absent from shipped assets. The existing `award_xp()` path for other retained games remains in the bundle.
4. Runtime UI says exploration awards no XP; all three scene screens contained only the biome name, controls, and “Explore only · No XP.” No station markers or completion controls appeared.
5. Existing learning code still passes the reviewer gate (`shippableOnly(...REVIEWERS)`) and the product policy remains pending. Existing shape-hunt/sky-runner historical identifier checks and legacy XP tests remain unchanged and pass.

No learning completion or XP award action was triggered in browser testing. The browser showed a pre-existing local total of 1,411 XP at the homepage before exploration. The total was not re-read afterward because the browser session became inaccessible during the final responsive recheck; no XP change is claimed from a before/after profile comparison. This route has no path to write XP by construction.

## Files changed

**Added**

- `src/games/world-explorer-live/explore-only.jsx`
- `src/games/world-explorer-live/explore-only.css`
- `src/games/world-explorer-live/explore-only.test.js`
- `src/games/world-explorer/biomes/expeditions.js`
- `docs/bulbuli/PHASE-2-7-EXPLORE-ONLY.md`

**Modified**

- `src/games/registry.js`
- `src/games/world-explorer/ExpeditionCanvas.jsx`
- `src/games/world-explorer/biomes/index.js`
- `src/games/world-explorer/text.js`
- `src/games/world-explorer-live/index.jsx` (gated-entry comment only)
- `src/games/world-explorer-live/liveServer.js` (gated-entry comment only)
- `src/learning/tests/isolation.test.js`
- `src/learning/tests/isolation-build.test.js`
- `docs/qa/dist-baseline.txt`

No files or GLB assets were deleted. `public/models/bulbuli.glb` and the procedural Sundarbans/Amazon/Sahara environment and fauna implementations remain. No package dependency, authentication code, Supabase migration, schema, or XP/history record was modified.

## Automated verification

- `npm test`: **689 passed, 0 failed, 1 TODO**; command exit status 0. The TODO is the existing U1–U7 release assertion in `src/learning/tests/xpRules.test.js`; it remains pending by design.
- Explore-only plus production-import-graph isolation tests: **6 passed, 0 failed**. The isolation build test and full isolation suite after the final CSS change: **20 passed, 0 failed**.
- `npm run lint`: passed with the repository’s existing warnings, primarily in unrelated VoxelCraft files.
- `npm run build`: passed; 3,112 modules transformed.
- Production build asset inventory remained consistent with the updated baseline and includes only the preserved shared mascot GLB.

Explore-only bundle measurements from the final production output:

| Asset | Raw bytes | gzip bytes |
| --- | ---: | ---: |
| `explore-only` JS entry | 111,771 | 41,011 |
| `ExpeditionCanvas` JS chunk | 97,809 | 32,995 |
| `explore-only` CSS | 19,533 | 4,623 |

These chunks are lazy-loaded from the catalog route: the renderer and its Three.js dependencies load when World Explorer is opened. The entry does not load the learning adapter. Gzip sizes above were measured with Node `zlib.gzipSync`; Vite’s displayed gzip figures use its own rounded measurement.

## Browser QA

The preview started from the repository’s production `dist/` output on host-context Vite preview port 4178. Both `127.0.0.1` and `localhost` returned HTTP 200. A fresh in-app browser page opened the verified URL `http://127.0.0.1:4178/`.

| Check | Result |
| --- | --- |
| Explore menu at 1440×900 | Three styled cards and actions rendered; document width 1440; no horizontal overflow. Screenshot captured inline. |
| Sundarbans | Entered and rendered the Sundarbans scene and Bulbuli. Keyboard `W` movement visibly changed the view/player position. One canvas; zero browser console errors. Screenshot captured inline. |
| Amazon Rainforest | Entered and rendered Amazon procedural forest scene. One canvas; zero browser console errors. Screenshot captured inline. |
| Sahara | Entered and rendered Sahara dunes, rocks and environment. One canvas; zero browser console errors. Screenshot captured inline. |
| Re-entry/switching | Switched Sahara → Sundarbans → Amazon. Each transition showed one active canvas; no console errors were reported. |
| Touch controls at 390×844 | On-screen movement and camera-turn pointer controls visibly moved the player/camera. This was browser pointer automation at a mobile-sized viewport, not a physical touchscreen test. Screenshot captured inline before the final toolbar-width CSS adjustment. |
| English/Bangla | English and Bangla exploration notice, biome names/descriptions, controls, and actions appeared in their respective languages. |
| Learning actions | No station markers, journal, learning report, or station completion controls appeared in Explore-only scenes. |
| GLB requests/assets | `pageAssets` inventory showed no GLB asset URL. No browser console errors or missing asset errors were observed. The active import-graph test also finds no GLB references. |

Screenshots were captured inline in the browser session; they were not saved as files in the repository. The last CSS adjustment fixed narrow mobile toolbar labels that had wrapped at 390 px. The browser runtime then reset and subsequent `GetCursorPos` calls returned access denied, so the final 390 px screenshot could not be recaptured. The earlier pointer-control test and responsive screenshot predate that width-only CSS adjustment.

## Performance and resource observations

- Scene FPS, draw calls, triangles, JavaScript heap growth, and GPU resource counts could not be read through the supported browser interface. The page evaluation surface did not expose performance entries or renderer internals.
- One canvas was present for each active scene during biome switching. Switching did not produce browser console errors. This supports functional teardown/re-entry but is not a direct GPU-memory leak measurement.
- No GLB requests were observed; fauna and biome environment remain procedural/illustrated and share the existing Three.js renderer.
- Amazon wildlife is covered by existing procedural fauna automated tests; the browser screenshots confirmed the biome scene, but did not positively identify a specific animal encounter.

## Remaining blockers and readiness

- The final mobile toolbar CSS needs one fresh 390×844 browser capture because the browser interface became unavailable after its edit. The earlier 390×844 run verified touch movement and camera controls before that CSS-only adjustment.
- Frame rate, draw calls, triangles, and GPU resource growth remain unmeasured through the available browser interface.
- U1–U7 and content reviewer approvals remain unresolved. That blocks the gated World Explorer learning mode and its XP rewards; it does not affect Explore-only mode. The existing XP TODO is intentionally retained.
- The browser did not provide a before/after XP profile comparison after exploration. Structural isolation and the “No XP” UI were verified instead.

**Preview readiness: GO for a controlled preview of the Explore-only route**, with the mobile toolbar recapture and performance measurements tracked as follow-up QA. This is not authorization to expose learning mode, activate U1–U7, or deploy to production. The host-context preview process started for QA was verified as this repository’s Vite preview and stopped at the end of testing.
