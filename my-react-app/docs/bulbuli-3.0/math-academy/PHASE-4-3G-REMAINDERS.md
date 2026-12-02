# Phase 4.3G — What Do We Do with the Leftovers?

Baseline `20be952c2fc767b1f57a24217b21e96bd525cb7c`. Open **Multiplication and Division** on the Math Academy map and choose **Start What Do We Do with the Leftovers?**, or visit `/math?lesson=decide-with-remainders`.

## Lesson

- Discover uses 14 pencils and boxes that hold 4. Counting full boxes gives 3 with 2 pencils outside. Packing every pencil needs 4 boxes, including a partly filled box. Both results use `4 × 3 + 2 = 14`.
- Understand switches between the two goals without changing the starting quantity or capacity. A labeled diagram and live text show what happens to the leftover pencils.
- Guided practice gives three stories and targeted retries. Four generated independent problems mix both goals, including exact fits. Review compares the first answers with worked solutions. Restart starts a new attempt.
- The lazy bilingual lesson lives in `src/catalog/remainders/`, reuses the existing division model and lesson frame, and remains in the existing unit. It uses the same tab-local completion behavior as the other lessons. It does not teach dividing leftover items into fractional parts.

## Validation
Full suite: 757 passed, 0 failed, and one existing U1–U7 TODO. Lint, production build, bundle isolation and whitespace checks passed. Share and Group also passed its Chromium regression.

- Model tests verify both interpretations for the same quotient and remainder, zero and exact fits, and reproducible practice for all four goal-and-remainder combinations.
- Local Chromium covered keyboard, emulated touch, both packing goals, guided retry, deferred independent feedback, restart, direct URLs, and Back. English and Bangla passed in both themes at 360, 390, 768, and 1,440 pixels. The map and lesson requested no game engines, Three.js, or unrelated lesson entries. Local instrumentation observed no XP or legacy progress writes.
- Hosted visual acceptance, physical-device checks, and manual screen-reader checks remain pending.

## Performance

Production builds used the same Cloud workspace and lockfile. Gzip sums per file at level 6 with a zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 721,432 | 722,122 | 201,083 | 201,253 |
| Total production output | 7,852,954 | 7,864,874 | | |
| Remainders lesson above the cold map | | 16,897 | | 6,393 |

The initial entry grew by 170 gzip bytes. The two lesson-specific lazy chunks account for 3,674 gzip bytes. Output grew from 163 to 166 files.
