# Bulbuli Game Library Cleanup Audit

**Phase:** 1 (read-only repository audit)
**Date:** 2026-11-29
**Scope:** catalog, routes, target games and assets, progress integration, and proposed safe implementation boundaries.

No application source, assets, dependencies, tests, or configuration were changed during this phase. The only new file is this audit.

## Summary and current-state findings

The homepage is generated from `src/catalog/learningCatalog.js`; it currently contains 13 cards, including `shape-lab`, `sky-runner`, and the `free-practice` Adventure Run mode. These are not removed yet. `Shape Lab 3D` is a combined card for the existing Shape Hunt 3D and Shape Sorting games. There is also a separate, already implemented `Sky Science Explorer` activity (`src/games/discovery-labs/`), so the requested `Sky Explorer` needs a product decision about whether to rename/reposition/extend it or create a distinct activity.

World Explorer is not currently built from large GLB environment packages: its three biome maps use procedural terrain and handcrafted Three.js geometry. Its Amazon wildlife renderer did load 13 GLB models; a separate `bird_orange.glb` was also present as an unused orphan despite a test that asserted it should be absent. The implementation removed both the 13 imported fauna models and that orphan. The three procedural biome environments remain in the current map and scene architecture.

The repository has pre-existing release/build audits and tests that assert current catalog counts, game availability, and World Explorer GLBs. Those will need deliberate updates in an approved implementation phase. A build/test was not run in this read-only phase.

## Catalog, homepage, and routes

| Concern | Files/modules | Relationship |
|---|---|---|
| Catalog source, card copy, categories, modes, counts | `src/catalog/learningCatalog.js`, `src/arcade/homeCatalog.js` | Catalog entries map cards to one or more registry game IDs. Category and zone counts derive from this data. |
| Catalog rendering and mode chooser | `src/arcade/ArcadeHome.jsx`, `src/catalog/CatalogTile.jsx`, `src/catalog/ModePicker.jsx`, `src/arcade/CategoryPills.jsx` | Home filters the catalog; multi-mode cards open the picker. |
| Home styles and art | `src/catalog/catalog.css`, `src/arcade/arcade.css`, `src/arcade/v3-interactions.css`, `src/games/registry.js` art imports | Shared tile presentation is used by all catalog entries; remove only retired game-specific art imports/styles. |
| Game registry and route lookup | `src/games/registry.js`, `src/games/categories.js`, `src/arcade/gameLoader.jsx`, `src/arcade/lazyGames.js`, `src/main.jsx` | Registry owns game IDs, direct paths, component lazy imports, and art. `getGameByPath` resolves direct game URLs; lazy loading is shared by direct pages and launcher. |
| Search and link metadata | `src/catalog/learningCatalog.js`, `src/arcade/zone.js`, `public/sitemap.xml`, card favorites in catalog | Search/filter entries are catalog-backed. Registry routes and sitemap are separate entry points that require cleanup too. |
| Tests and release assertions | `src/catalog/learningCatalog.test.js`, `src/arcade/zone.test.js`, `src/games/categories.test.js`, `src/learning/tests/isolation-build.test.js`, `src/learning/tests/review-build.test.js`, `docs/qa/` | Tests explicitly expect the current 13-card catalog, Free Practice, Shape Lab, Sky Runner, and World Explorer GLBs. |

Current catalog specifics:

- `shape-lab` exposes `shape-hunt` and `shape-sorting`.
- `adventure-run` has three playable modes (Multiplication Hop, Letter Hop, Free Practice) plus two coming-soon placeholders. Free Practice opens the separate `ball-dash` game.
- `sky-runner` is a catalog card and a registered game.
- `sky-science-explorer` is an existing registered catalog card, currently implemented through `src/games/discovery-labs/index.jsx`.
- `world-explorer` is a registered catalog card, routed through `src/games/world-explorer-live/index.jsx`.
- Other games, course/tool cards, zone totals, favorites, and filters are data-driven from the same catalog. Removing entries/modes should naturally recalculate counts; no hardcoded home count was found in `homeCatalog.js`.

The user-specified target catalog lists eight Play & Learn experiences, while the present catalog also has Build & Create cards (Math Master, Pro Coder, Game Studio, RoboForge). Preserve those unaffected cards unless the intended scope is clarified by the approved implementation brief; their removal is not specified.

## Target game dependency and preservation map

### Adventure Run / Free Practice

The `free-practice` mode is a catalog mode in `src/catalog/learningCatalog.js` that dispatches to `ball-dash` (`src/games/ball-dash/`). `ball-dash` has its own registry entry, route, art, scene, CSS, engine, tests, sound effects, and share URL. `bouncy-hop` is the other two modes' shared game. The requested removal is the Free Practice mode and associated Ball Dash entry points; confirm whether `ball-dash` has any other external/direct consumers before deleting its whole game module. Keep `bouncy-hop`, the Adventure Run catalog card, and their XP/progress behavior.

### Sky Runner

`src/games/sky-runner/` contains its own game screen, Three.js/R3F canvas, text, art, and CSS. The registry imports its art and lazy-loads the game. The catalog, its tests, direct route and `public/sitemap.xml` need review. `public/models/bulbuli.glb` is shared by other games (including Sky Science and other 3D experiences), so it is not a Sky Runner-only asset. `three`, `@react-three/fiber`, and `@react-three/drei` are used throughout the app and must remain.

### Shape Lab

`shape-hunt` is a 3D activity (`src/games/shape-hunt/ShapeScene.jsx`) with its own game ID, scene, logic, styles, and test. `shape-sorting` is a separate drag-and-sort game with its own renderer and logic. Both are exposed by the Shape Lab catalog entry. Neither module should be removed automatically as a consequence of renaming the catalog card; determine whether the replacement will reuse/retitle either game or replace both. The Three.js dependency is shared by many retained games. `src/arcade/arcade.css` contains Shape Hunt-specific tile artwork styles; shared catalog tile styles remain needed.

### World Explorer

The production route is `world-explorer` → `world-explorer-live` → `WorldExplorerGame.jsx`. `WorldExplorerGame.jsx` imports `BIOMES` from `biomes/index.js`; that module currently registers Sundarbans, Amazon, and Sahara. The game uses a lazy `ExpeditionCanvas.jsx` scene. Shared game infrastructure includes expedition/session logic, player and camera controls, input/touch controls, station investigation, terrain helpers, lighting/atmosphere, and learning adapter transactions. The biome map modules, biome-specific rendering, wildlife, tests, and their imports must be traced before removal.

`ExpeditionCanvas.jsx` imports Sundarbans, Amazon, and Sahara scenery/rendering modules in one scene chunk. The 13 GLB fauna models and the unused bird orphan have been removed; Amazon animals now use low-poly primitives. The existing three biome maps are hand-authored/procedurally generated JavaScript, not packaged GLB maps. Shared map, player, camera, movement, investigation, and resource-disposal patterns remain.

### Progress, XP, identity, and saved data

Most established arcade games use `src/hooks/useGameProgress.js` for local per-game saves, stars, and guest XP, and `src/hooks/useScoreSync.js`/`src/lib/xp.js` for signed-in score and XP synchronization. Newer learning activities such as World Explorer use the adapter/store/transaction layer (`src/learning/adapters/`, `src/learning/store/`, `src/learning/transactions.js` and `src/learning/xpRules.js`). Authentication and user state live in `src/auth/`; badges/achievements are configured under `src/badges/`, `src/achievements/`, and `src/data/badgesConfig.js`.

Progress is keyed by stable game IDs and persisted in local storage and the existing Supabase profile/learning integration. Do not rename existing IDs or alter database schemas as a side effect of card-title changes. If a new Shape Explorer or Sky Explorer receives a new ID, old saves must remain intact; decide whether the existing activity's ID should be retained to carry its progress forward. Removing a game should not delete old local/cloud records. Confirm the shared `ball-dash` game ID's persisted progress behavior before retiring its route.

## Asset inventory and footprint

Sizes below are on-disk bytes from the pre-change repository. The 13 GLBs imported by `AmazonModel.jsx` total **5,516,840 bytes (about 5.26 MiB)**. The unused `bird_orange.glb` orphan added **2,992,924 bytes**. GLB files contain embedded model data; no standalone World Explorer biome texture/HDRI directory was found. The scene creates biome surface/shadow textures procedurally at runtime.

| World Explorer model | Bytes | Use |
|---|---:|---|
| anaconda.glb | 307,640 | Amazon fauna |
| armadillo.glb | 407,544 | Amazon fauna |
| capuchin.glb | 257,268 | Amazon fauna |
| crimson-fangback.glb | 449,140 | Amazon fauna |
| harpy-eagle.glb | 808,048 | Amazon fauna |
| hoatzin.glb | 532,988 | Amazon fauna |
| jaguar.glb | 555,408 | Amazon fauna |
| macaw-blue-yellow.glb | 558,580 | Amazon fauna |
| macaw-flying.glb | 368,624 | Amazon fauna |
| morpho.glb | 545,096 | Amazon fauna |
| ocelot.glb | 123,808 | Amazon fauna |
| scarlet-macaw.glb | 90,776 | Amazon fauna |
| toco-toucan.glb | 511,920 | Amazon fauna |
| **Total imported World Explorer GLBs** | **5,516,840** | **13 files** |
| `bird_orange.glb` (unused orphan) | 2,992,924 | Removed as stale, unreferenced asset |
| `public/models/bulbuli.glb` | 1,952,520 | Shared model; preserve |

The 13 imported models and the unused orphan have all been removed, saving **8,509,764 bytes** from the asset directory before compression/caching effects. There are no identified World Explorer texture files to count separately.

Sky Runner source inventory: `src/games/sky-runner/` has 7 files (including `RunnerCanvas.jsx`, 32,884 bytes; `SkyRunnerGame.jsx`, 17,063 bytes; CSS, copy, art, and entry module) totaling approximately 69 KB. It imports the shared Bulbuli model; no Sky Runner-only GLB is identified. Ball Dash source assets and modules must be evaluated for exclusive ownership after reference search.

## Performance and baseline evidence

- Individual games are lazy-loaded via dynamic imports in `src/games/registry.js`; shared Three.js/R3F dependencies remain because retained games use them.
- During Phase 2 implementation, clean before/after production builds were measured. The before/after byte counts, gzip method, initial JavaScript request counts, and World Explorer chunk changes are recorded in the [Phase 2 implementation report](GAME-LIBRARY-CLEANUP-REPORT.md). These are build artifact measurements, not live network or device frame-rate benchmarks.
- No network trace or rendered frame/draw-call benchmark was performed.

## Recommended lightweight replacements and migration risks

1. **Shape Explorer:** build an SVG/HTML 2D activity and interactive challenges, or first assess whether to evolve/replace existing Shape Hunt and Shape Sorting. A distinct 2D component avoids R3F and GLB dependencies. Retain the stable old IDs only where the experience and progress mapping remain honest; do not discard existing saves.
2. **Sky Explorer:** first inspect/decide on `discovery-labs` / `sky-science-explorer`, which already covers rain, planets, and habitats and has its own XP/progress adapter. Reusing or evolving it would avoid parallel implementations and duplicate content; preserve its stable ID if it is the direct successor. No new heavy rendering dependency is needed.
3. **World Explorer:** keep shared exploration/session/learning architecture and generate or hand-author reusable, low-poly wetland, rainforest, and desert forms. Limit repeated meshes/materials, retain biome-specific lessons/stations only when valid, lazy-load the scene, and dispose generated resources. If Amazon fauna GLBs are removed, provide simple procedural/illustrated wildlife substitutes or explicitly accept a fauna reduction. Sundarbans and Sahara appear already procedural; benchmark them independently from Amazon fauna.
4. **Free Practice:** remove its mode in catalog and confirm Ball Dash has no direct consumer beyond the mode before deleting its route and files. Preserve Adventure Run's Bouncy Hop modes.
5. **Catalog:** update both English and Bangla copy, card modes, favorites, registry art imports, category counts and catalog tests. The current eight-item desired list uses the new labels Shape Explorer and Sky Explorer; its exact relationship to existing Shape Hunt/Sorting and Sky Science requires stable-ID choices.

Principal risks are broken direct URLs/deep links, stale catalog tests/sitemap entries, orphaned favorite/progress records, loss of Amazon wildlife or attribution obligations when removing GLBs, stale offline/service-worker caches, and accidentally removing shared renderer/model/XP utilities. Existing saved scores and XP should be retained even when an activity is no longer discoverable.

## Approval boundary

Phase 1 was completed and approved. Implementation followed the user's subsequent authorization; see the implementation report for the delivered changes and measurements.
