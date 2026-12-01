# Phase 4.6E — Find the Price for One

Baseline `3645b1aa514d3b244f20f701daa07875fdb0c6b4`, after hosted acceptance of Keep the Ratio. In Math Academy, expand **Mathematical Thinker → Percentages, Ratios and Rates**. Select **Start Find the Price for One**, or visit `/math?lesson=find-the-price-for-one`.

## Lesson

A pack of three pencils priced at ৳18 costs ৳6 per pencil. A ৳25 pack of five costs ৳5 per pencil. The second pack therefore has the lower unit price even though it costs more altogether.

The workspace changes the second pack's quantity and price, then shows an equivalent ratio table for one pencil, one pack, and two packs. Guided and independent practice cover both winners and a tie. Review shows the first response and both divisions. Unit price comparisons use exact integer cross-products. The English and Bangla lesson reuses the existing five-stage visual-choice frame and tab-local journey. The scope is whole-taka unit prices for identical items, with no minimum-purchase or budget comparison.

## Validation
Full suite: 784 passed, 0 failed and one existing U1–U7 TODO. Lint, production build, bundle isolation and whitespace checks passed.

Model tests verify the total-cost counterexample, equivalent table rows, exact ties, and reproducible practice. Chromium verified both workspaces and the Keep the Ratio regression, keyboard, emulated touch, guided retry, independent review, restart, browser Back and direct links. English and Bangla were checked in both themes at widths of 360, 390, 768 and 1,440 pixels. The map and lessons made no game engine or Three.js requests and no local XP or legacy progress writes. Hosted visual acceptance, physical devices and manual screen-reader behavior remain unverified.

## Performance

Production builds used the same workspace and lockfile. Gzip sums per file at level 6 with zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 728,149 | 728,569 | 202,734 | 202,838 |
| Total production output | 7,940,696 | 7,946,863 | | |
| Unit price route above cold map | | 15,411 | | 6,427 |

The initial entry grew by 104 gzip bytes. The lesson-specific lazy chunks account for 2,036 gzip bytes. Output grew from 185 to 187 files.
