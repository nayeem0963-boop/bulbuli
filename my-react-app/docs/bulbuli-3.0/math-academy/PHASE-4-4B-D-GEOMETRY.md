# Phases 4.4B–D — Symmetry, ruler measurement, perimeter and area

Baseline `b82d712630cf2303e11d1e0d5f8d91a885e561ff`, after hosted acceptance of Turn and Sort Shapes.

| Phase | Lesson | Map unit | Direct route |
|---|---|---|---|
| 4.4B | Find the Mirror Line | Shape Properties | `/math?lesson=find-the-mirror-line` |
| 4.4C | Measure with a Ruler | Geometry and Measurement | `/math?lesson=measure-with-a-ruler` |
| 4.4D | Around or Inside? | Geometry and Measurement | `/math?lesson=around-or-inside` |

Each lesson has a bilingual worked example, interactive SVG workspace, guided retries, independent practice with deferred feedback, and a first-attempt review. The lesson modules and exact integer models live in `src/catalog/geometry/`. They share the visual-choice lesson frame, with the same existing tab-local completion behavior.

- Symmetry reflects vertices about a candidate line and draws the reflected outline on demand. The square and non-square rectangle demonstrate why a diagonal works for one and fails for the other.
- The ruler uses uniform centimeter intervals. Moving the four-centimeter strip from 0–4 to 6–10 preserves its drawn width. Practice includes nonzero starts.
- The perimeter and area workspace switches between the boundary and a grid of unit squares. The 5×1 and 3×3 examples both have perimeter 12 units, and their areas are 5 and 9 square units.
- The existing Shape Explorer and other activities remain linked. Enumeration of every possible symmetry line, unit selection, irregular area and volume remain outside these lessons.

## Validation
Full suite for the published batch: 767 passed, 0 failed and one existing U1–U7 TODO. Lint, production build, bundle isolation and whitespace checks passed.

Model tests exercise reflection through all supported directions, ruler translation, equal-perimeter counterexamples, bounded question sampling, and unique answer choices. Local Chromium exercised each lesson's workspace, guided retry, independent review, restart, Back, direct URL, keyboard and touch emulation. Both languages and themes were checked at widths of 360, 390, 768 and 1,440 pixels. The three routes loaded their own entries with no game engine or Three.js requests. Instrumentation observed no local XP or legacy progress writes. Hosted acceptance, physical-device checks and manual screen-reader checks remain pending.

## Performance

The geometry lessons and Phase 4.5A are in one preview publication. Production builds used the same workspace and dependency lockfile. Gzip sums per file at level 6 with a zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 722,423 | 724,841 | 201,331 | 201,905 |
| Total production output | 7,874,961 | 7,905,944 | | |
| Symmetry route above cold map | | 16,028 | | 7,014 |
| Ruler route above cold map | | 14,456 | | 6,514 |
| Area route above cold map | | 16,211 | | 7,022 |
| Fractions route above cold map | | 17,446 | | 7,114 |

The batch increases the initial entry by 574 gzip bytes and changes the output inventory from 168 to 175 files. Cold-route measurements include shared lesson assets fetched alongside each lazy entry.
