# Phases 4.6F–H — Percentages, equations and charts

Baseline `d88030461fc2b7451cd83b8857f392c14fa25421`, after hosted acceptance of Find the Price for One. This batch covers one lesson in each of the next three applied mathematics areas on the roadmap.

| Lesson | Map unit | Direct route |
|---|---|---|
| Percent Off | Percentages, Ratios and Rates | `/math?lesson=percent-off` |
| Balance Both Sides | Patterns and Equations | `/math?lesson=balance-both-sides` |
| Read the Bar Chart | Data, Statistics and Reasoning | `/math?lesson=read-the-bar-chart` |

Percent Off uses a patterned hundred square to show the percentage removed and distinguishes cash savings from the sale price. Balance Both Sides compares a one-sided move with a matched subtraction that preserves equality and isolates the unknown. Read the Bar Chart uses a fixed zero-based scale and a matching semantic data table. Learners change a vote count, then practice reading counts, differences and totals.

All three lessons use the shared visual-choice frame. They have English and Bangla copy, guided retries, independent practice with feedback in Review, and the existing tab-local lesson record. They add no game routes, account persistence, dependencies or XP rules. The scope is whole-taka discounts, one-step additive equations, and reading or editing a provided data set.

## Validation

- Production build and lint passed after each section. The additions are React JSX and JavaScript, and the app has no separate TypeScript check configured.
- Full suite: 787 passed, 0 failed and one existing U1–U7 TODO. Bundle isolation and whitespace checks passed.
- Chromium covered all three workspaces, including 0% and 100%, a one-sided equation move and matched subtraction, and zero and maximum votes with chart/table agreement. It also exercised keyboard, emulated touch, guided retries, independent scoring, restart, direct links and Back. Both themes and languages passed at widths of 360, 390, 768 and 1,440 pixels. Routes requested no game engine or Three.js, and no local XP or legacy progress writes were observed.
- Hosted visual acceptance, physical devices and manual screen-reader checks remain pending.

## Performance

Production builds used the same workspace and lockfile. Gzip sums per file at level 6 and zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 728,569 | 729,919 | 202,838 | 203,240 |
| Total production output | 7,946,863 | 7,961,614 | | |
| Percent route above cold map | | 14,370 | | 6,554 |
| Balance route above cold map | | 14,202 | | 6,369 |
| Chart route above cold map | | 15,981 | | 7,187 |

The initial entry grew by 402 gzip bytes. Output grew from 187 to 191 files.
