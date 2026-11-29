# Bulbuli — Phase 2.5 Validation

**Status: automated checks complete; browser QA blocked; release approval not established.** This report records the existing Phase 2 cleanup and its stabilization checks. No cleanup was restarted, and no commit, push, merge, or deployment was made.

## 1. Automated validation

- `npm test`: **683 passed, 0 failed, 1 TODO** (684 total). The TODO is the existing U1–U7 release assertion at `src/learning/tests/xpRules.test.js:91`; details are in the separate [XP policy decision note](PHASE-2-5-XP-POLICY-DECISION.md). The Math Master notation test passes after its test-only tolerance assertion update. No curriculum calculation changed.
- Focused rerun: `node --test src/catalog/learningCatalog.test.js src/games/math-master/curriculum/curriculum.test.js`: **24 passed, 0 failed**.
- `npm run lint`: **passed** (exit 0); existing Oxlint warnings remain, primarily in unrelated VoxelCraft and other existing files.
- `npm run build`: **passed**, Vite 8.3.4, 3,138 modules transformed.
- Bundle evidence from the production build: 83 emitted JS files, 3,472,479 raw JS bytes, 1,066,160 bytes summed after per-file gzip. These are build artifact measurements, not runtime performance results.

## 2. Browser QA

**No page-level browser checks or screenshots were completed.** The documented preview command printed `http://127.0.0.1:4178/`. A local HTTP request timed out; a fresh in-app browser tab opened at that exact URL returned `net::ERR_CONNECTION_TIMED_OUT`. A second preview process reported port 4178 already in use, while the same local HTTP probe continued to time out. Playwright, Playwright Core, `@playwright/test`, Puppeteer, Puppeteer Core, jsdom, and happy-dom are not installed in the workspace. I did not use the unidentified pre-existing Chrome tab, bypass a browser security control, or infer a successful page load from the server output.

| Check | Result |
| --- | --- |
| Homepage/catalog at 1440×900 | Not performed: browser could not reach preview |
| Homepage/catalog at 768×1024 | Not performed |
| Homepage/catalog at 390×844 | Not performed |
| Homepage/catalog at 360×740 | Not performed |
| Shape Explorer modes/interactions/touch/localization | Not performed in a browser |
| Sky Explorer and Adventure Run interactive flows | Not performed in a browser |
| World Explorer rendering, console, asset requests, switching/leaks | Not performed in a browser |
| Screenshots | None captured |

Automated node tests passed for catalog/route contracts, Discovery Labs learning logic, Bouncy Hop movement/scoring and World Explorer biome maps, stations, movement, controls, and learning/session rules. They do not substitute for rendered-browser or device testing. FPS, draw calls, and rendered triangle counts were not measured.

## 3. Routes, references, and progress compatibility

- Catalog, registry, and sitemap tests confirm the active catalog and route set. The catalog has eight Play & Learn and four Build & Create cards. Free Practice is absent; Adventure Run exposes Multiplication Hop and Letter Hop, with the other two modes still coming soon.
- No active registry route/import remains for Sky Runner or Ball Dash. Their production source directories are removed. `sky-runner` and `ball-dash` references that remain are historical XP/achievement compatibility keys. Shape Hunt and Shape Sorting implementations remain on disk as requested; their routes and catalog entries are retired. Their badge IDs and styling/history references remain intentionally.
- `rg` found no active import or runtime reference to any deleted fauna GLB. The only match is `rainforestBird.test.js`, which asserts that the orphan file is absent. The only remaining GLB under `src`/`public` is the shared `public/models/bulbuli.glb` (1,952,520 bytes).
- Shape Explorer uses route/game ID `shape-explorer` and legacy progress ID/XP key `shape-hunt`. Automated catalog assertions verify the key mapping and check that old Shape Hunt progress is only read for the displayed best score; it does not skip the new activity start or mark a new challenge complete. The new activity begins in Explore with `challengeDone` false. Shape Sorting records remain untouched. This is a source-contract test; an actual seeded-browser persistence run could not be performed.
- Sky Explorer is the renamed Discovery Labs game. The catalog and registry retain `sky-science-explorer`, and the implementation’s `GAME_ID` remains `sky-science-explorer`. The separate legacy learning-event key `sky-runner` remains in `transactions.js` for event compatibility. Discovery Labs engine tests pass; no browser playthrough occurred.
- No Supabase migration, database schema, XP record, profile, or historical record was edited in this validation. The test environment reports missing Supabase URL/key, so deployed database state and account cloud-sync behavior were not inspected.

## 4. Retained-game regression evidence

- Catalog tests cover active route/card reachability, Adventure Run mode wiring, Sky Explorer ID stability, and Shape Explorer’s light/no-3D contract.
- Existing Bouncy Hop tests cover run restart, fresh run state, score/XP calculations, jump, movement, flight, and controls. These engine-level tests passed; visual operation of Multiplication Hop and Letter Hop was not checked.
- Existing World Explorer tests cover all three biome map/terrain/collision paths, navigation, player movement, camera and touch gesture logic, learning stations/interactions, visit/session recovery, and XP calculation/commit rules. These are model/logic tests, not a rendered GL context test.
- Build success confirms active static/dynamic imports resolve. There is no browser evidence for navigation, overflow/clipping, console errors, restart behavior, or live asset requests.

## 5. Deleted GLB inventory and reconciliation

The inventory below is the pre-removal on-disk byte count, also recorded in `GAME-LIBRARY-CLEANUP-AUDIT.md`.

| Deleted file | Bytes | Classification |
| --- | ---: | --- |
| `src/games/world-explorer/assets/anaconda.glb` | 307,640 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/armadillo.glb` | 407,544 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/capuchin.glb` | 257,268 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/crimson-fangback.glb` | 449,140 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/harpy-eagle.glb` | 808,048 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/hoatzin.glb` | 532,988 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/jaguar.glb` | 555,408 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/macaw-blue-yellow.glb` | 558,580 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/macaw-flying.glb` | 368,624 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/morpho.glb` | 545,096 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/ocelot.glb` | 123,808 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/scarlet-macaw.glb` | 90,776 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/toco-toucan.glb` | 511,920 | Imported Amazon wildlife |
| `src/games/world-explorer/assets/bird_orange.glb` | 2,992,924 | Unused orphan |
| **13 imported models** | **5,516,840** | **Sum of first 13 rows** |
| **14 total removed GLBs** | **8,509,764** | **Imported models plus orphan** |

The earlier wording that called 8,509,764 bytes “13 imported models” was a count-label error: that byte total includes 14 files. The later Phase 2 split is arithmetically correct. All 13 imported models now have procedural wildlife replacements; the orphan was unreferenced. The shared Bulbuli model was preserved.

## 6. XP policy conflict and release blockers

The current executable World Explorer path passes `APPROVED_PRODUCT_POLICY` from `src/learning/productPolicy.js` to the live adapter. Separately, `PRODUCT_POLICY` is still pending U1–U7; `xpRules.test.js` preserves a TODO gate; and `docs/PHASE-2A-DESIGN.md` still marks D4 as an unresolved hard precondition. The mismatch is documented in [PHASE-2-5-XP-POLICY-DECISION.md](PHASE-2-5-XP-POLICY-DECISION.md). No XP values were changed during this pass.

The user must explicitly confirm or reject the configured U1–U7 values and reconcile the design/release gate before World Explorer learning XP is released. `src/learning/reviewers.js` is empty, so World Explorer currently has no shippable learning content; named science and Bangla approvals are also required before those activities can become playable. Existing legacy XP flows for other games were not changed.

Additional blockers/limits:

- Browser QA remains incomplete until a supported browser can reach a local preview URL or a headless browser runtime is made available.
- No live Supabase account/cloud-save test was possible because credentials are not configured in this workspace.
- Runtime rendering metrics and biome-switch resource-leak checks remain unmeasured.

## 7. Recommended next steps

1. Resolve the U1–U7 authority conflict explicitly; align the policy object, design status, and release assertion without activating unapproved rules.
2. Provide a browser runtime that shares the local server network namespace (or install/use a permitted headless browser runtime). Then repeat the requested desktop/tablet/mobile visual and interactive checks, including seeded legacy progress.
3. Complete reviewer approvals before World Explorer learning content is made playable; then run account-backed XP sync checks in an authorized test environment.
4. Capture actual FPS, draw calls, and triangles for each biome and verify no console errors, missing requests, or resource growth across repeated biome switches.
5. Re-run the browser smoke suite and update this report before requesting production release approval.
