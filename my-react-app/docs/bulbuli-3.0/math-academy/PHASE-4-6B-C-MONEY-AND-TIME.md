# Phases 4.6B–C — Elapsed time and making change

Baseline `df92033b03aa6c868d5a18e269b14bcecb96493d`, after hosted acceptance of Read the Clock and the fractions and decimals batch.

| Lesson | Map unit | Direct route |
|---|---|---|
| How Long Did It Take? | Money and Time | `/math?lesson=how-long-did-it-take` |
| Make the Change | Money and Time | `/math?lesson=make-the-change` |

- **How Long Did It Take?** uses equal five-minute intervals. It models 3:50 to 4:15 as 10 minutes to 4:00 plus another 15 minutes. Learners change the end time and practice intervals within and across an hour, including the transition from 11 to 12.
- **Make the Change** uses whole taka. The workspace changes the price against a fixed ৳50 payment, then shows the count-up jumps, subtraction and one set of denominations for the change. Guided and independent items include exact payment.
- Both lessons use the existing bilingual visual-choice frame, guided retries, deferred independent scoring, and tab-local completion. The time scope is short intervals in five-minute steps. The money scope is one purchase at a time and sufficient payment.

## Validation
Full suite: 779 passed, 0 failed and one existing U1–U7 TODO. Lint, production build, bundle isolation and whitespace checks passed.

Model tests verify hour boundaries, uniform interval lengths, exact-payment handling, denomination sums and deterministic question generation. Local Chromium covered both workspaces, keyboard, emulated touch, guided retries, independent feedback, restart, direct links and Back. Both languages and themes were checked at 360, 390, 768 and 1,440 pixels. The existing Read the Clock lesson was included as a regression. The map and new lessons requested no game engine or Three.js. Instrumentation observed no local XP or legacy progress writes. Hosted acceptance, physical devices and manual screen-reader testing remain unverified.

## Performance

Production builds used the same workspace and lockfile. Gzip sums per file at level 6 with zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 726,559 | 727,453 | 202,323 | 202,539 |
| Total production output | 7,923,261 | 7,933,897 | | |
| Elapsed time route above cold map | | 14,743 | | 6,791 |
| Making change route above cold map | | 14,596 | | 6,413 |

The initial entry grew by 216 gzip bytes. Output grew from 179 to 183 files.
