# Phase 4.6D — Keep the Ratio

Baseline `2885148376304b54aff16fa8c816818c57879bbb`, after hosted acceptance of elapsed time and making change. In Math Academy, open **Mathematical Thinker → Percentages, Ratios and Rates** and select **Start Keep the Ratio**, or visit `/math?lesson=keep-the-ratio`.

## Lesson

- Discover introduces a consistent circle-to-square order. The base pack has a 2:3 ratio. Two identical packs make 4:6, while adding one bead of each shape to the base makes 3:4.
- Understand allows one to four equal batches, with a separate one-of-each toggle. Text reports both counts, and the two bead shapes can be distinguished without colour.
- Guided practice and four independently scored problems check common-factor scaling, additive changes, and reversed order. Review gives the actual first answer and the correct comparison. The assessment uses exact integer cross-products.
- The bilingual lazy route reuses the visual-choice frame and existing tab-local journey. Ratio tables, unit rates and percentages remain separate objectives.

## Validation
Full suite: 781 passed, 0 failed and one existing U1–U7 TODO. Lint, production build, bundle isolation and whitespace checks passed.

Model tests cover every workspace batch, the additive counterexample, ratio order and seeded practice. Local Chromium verified the visible bead counts and comparison changes, keyboard and emulated touch, guided retries, deferred independent feedback, restart, Back and direct URLs. It exercised English and Bangla in both themes at 360, 390, 768 and 1,440 pixels. The map and lesson made no game engine or Three.js requests and no local XP or game progress writes. Hosted acceptance, physical-device and manual screen-reader checks remain pending.

## Performance

Production builds used the same workspace and lockfile. Gzip sums per file at level 6 with zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 727,453 | 728,149 | 202,539 | 202,734 |
| Total production output | 7,933,897 | 7,940,696 | | |
| Ratio route above cold map | | 15,767 | | 6,767 |

The initial entry grew by 195 gzip bytes. The two ratio-specific lazy chunks account for 2,379 gzip bytes. Output grew from 183 to 185 files.
