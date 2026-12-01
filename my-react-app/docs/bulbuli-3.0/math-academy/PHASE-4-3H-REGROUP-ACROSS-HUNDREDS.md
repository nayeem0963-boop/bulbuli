# Phase 4.3 extension — Regroup across hundreds

Baseline `f15f5128879176142bd7ed6fb3531d7be00e2991`. Under **Foundation Explorer → Addition and Subtraction**, open either existing lesson, advance to Understand, and choose the new example from the problem list.

| Lesson | Example | Direct route |
|---|---|---|
| Make a Ten | 198 + 6 → 1 hundred, 10 tens, 4 ones → 204 | `/math?lesson=make-a-ten` |
| Exchange a Ten | 302 − 7 → trade a hundred, trade a ten, remove seven ones → 295 | `/math?lesson=exchange-a-ten` |

The model reuses the existing hundreds, tens and ones SVG blocks. Addition first bundles ten ones and then ten tens. Subtraction trades from the hundreds column when the tens column is zero. Both workspaces retain the old examples. Each lesson adds a fresh guided problem and two independent items covering a hundreds regrouping and its inverse check. Review keeps first-attempt scores and shows the worked equation. The Place Value description now points to the existing multi-digit comparison lesson. The scope is a three-digit starting value and a one-digit change. Larger operands and regrouping across thousands are outside this extension.

Both languages use standard numerals. The existing lesson identifiers, tab-local completion, game progress and XP behavior are preserved.

## Validation
Full suite: 789 passed, 0 failed and one existing U1–U7 TODO. Lint, production build, bundle isolation and whitespace checks passed.

Model regressions cover the original cases, seeded hundreds cases, exact conservation at each trade, final totals, inverse checks, and four distinct choices. Chromium exercised both original and hundreds cases, both languages and themes, keyboard and emulated touch, guided retries, independent review, restart, direct URLs and Back. It checked widths of 360, 390, 768 and 1,440 pixels. The map and lesson paths loaded no game engine or Three.js and made no legacy XP or game-progress writes. Hosted and physical-device acceptance and manual screen-reader checks remain pending.

## Performance

Production builds used the same workspace and lockfile. Gzip sums per file at level 6 with a zero timestamp. The chunk rows measure the named lesson entry, excluding shared dependencies.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 730,449 | 730,833 | 203,405 | 203,541 |
| Exchange a Ten entry | 10,724 | 11,775 | 3,659 | 4,056 |
| Make a Ten entry | 9,703 | 10,462 | 3,452 | 3,748 |
| Total production output | 7,967,864 | 7,972,987 | | |

The initial entry grew by 136 gzip bytes. The new shared regrouping copy is a lazy 877 gzip bytes. Output grew from 193 to 194 files.
