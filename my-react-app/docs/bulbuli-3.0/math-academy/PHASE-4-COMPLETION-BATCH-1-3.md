# Phase 4 completion batch — Division, measurement, fractions and decimals

Baseline `5ad8a3787336e10238dd96bb5952cd4e7606db52`, after hosted acceptance of hundreds regrouping. The batch adds four bilingual lessons and extends two existing workspaces. All lesson and unit IDs already in use are preserved.

| Section | Lesson or extension | Direct route |
|---|---|---|
| Multi-digit division | **Divide in Chunks** uses partial quotients for two- and three-digit dividends with a one-digit divisor. It covers exact division, a bounded remainder, and an independent inverse check. | `/math?lesson=divide-in-chunks` |
| Measurement | **Measure with a Ruler** adds centimeter-versus-meter choices. Advance to Understand. | `/math?lesson=measure-with-a-ruler` |
| Measurement | **Around or Inside?** adds an L-shaped area investigation. Advance to Understand and show the split. | `/math?lesson=around-or-inside` |
| Measurement | **Build Volume in Layers** counts unit cubes by layer and compares linear, square and cubic units. | `/math?lesson=build-volume-in-layers` |
| Fractions and decimals | **Fractions Beyond One** connects improper fractions, mixed numbers and exact wholes with equal-part bars. | `/math?lesson=fractions-beyond-one` |
| Fractions and decimals | **Add and Subtract Decimals** uses exact integer hundredths and shows column totals before bundling or the traded digits before subtraction. | `/math?lesson=add-and-subtract-decimals` |

The four new lessons use guided and independent practice, delayed independent feedback and the shared tab-local journey. Ruler unit choice and composite area are guided workspace extensions. The batch covers rectangular layers, grid-aligned composite area, basic length units, mixed forms and nonnegative decimal addition and subtraction. It preserves account progress, existing game routes and XP behavior.

## Validation
Full suite: 793 passed, 0 failed, and one existing U1–U7 TODO. Bundle isolation and whitespace checks passed.

- Production build and lint passed after each section and again for the combined batch. The app has no separate TypeScript checker configured. Changes are JSX, JavaScript and CSS.
- Model tests cover the quotient–remainder identity and unique distractors, the layer tile count, mixed form equivalence, and exact carrying and borrowing.
- Local Chromium exercised both measurement extensions and all four new lessons, including guided retry, independent review, reset, direct routes and Back. It checked keyboard and emulated touch, English and Bangla, both themes, and widths of 360, 390, 768 and 1,440 pixels. The tests observed no game engine or Three.js requests and no local XP or legacy progress writes.
- Hosted acceptance, physical-device checks and manual screen-reader checks remain pending.

## Performance

Production builds used the same workspace and lockfile. Gzip sums per file at level 6 and zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 730,833 | 732,433 | 203,541 | 203,990 |
| Total production output | 7,972,987 | 7,997,565 | | |

The initial entry grew by 449 gzip bytes. Output grew from 194 to 202 files. The four lesson entry chunks are lazy and range from 1,581 to 1,992 gzip bytes each, excluding shared assets.
