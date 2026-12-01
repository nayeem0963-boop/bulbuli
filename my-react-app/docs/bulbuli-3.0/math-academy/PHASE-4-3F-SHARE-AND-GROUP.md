# Phase 4.3F — Share and Group

Baseline `2728f6da1ca2c6181ffebc6b747630003cb503c3`. Open **Multiplication and Division** in Math Academy and select **Start Share and Group**, or visit `/math?lesson=share-and-group`.

## Lesson

- Discover shows two meanings of `12 ÷ 4`. Sharing creates four equal shares of three. Grouping creates three full groups of four.
- Understand starts with 14 counters. Each sharing round places one counter with each of four recipients. Each grouping round fills one group of four. Both modes preserve all 14 counters and stop with two left over. The visual model, live announcements, and `4 × 3 + 2 = 14` connect the result to multiplication.
- Two guided questions distinguish the size of a share from the number of groups. A retry hint addresses the quotient or remainder. Four generated independent questions cover both meanings, with and without leftovers. Review shows first-try scores, actual answers, and worked checks.
- The lesson is in `src/catalog/division/` and uses the shared five-stage frame and existing per-tab journey. It adds no curriculum IDs, game routes, dependencies, saved formats, or XP rules. Choosing whether to round up in a real-world problem remains outside this lesson.

## Validation
Full suite: 754 passed, 0 failed, and one existing U1–U7 TODO. Lint, production build, bundle isolation, and whitespace checks passed. Build Equal Groups also passed the Chromium regression.

- The division model tests cover counter conservation on each round, both interpretations, exact division, zero, canonical remainders, and deterministic mixed practice.
- Local Chromium verified map navigation, keyboard, emulated touch, browser Back, direct links and reload, both workspace modes, guided retries, deferred independent feedback, and restart. English and Bangla were checked in both themes at 360, 390, 768 and 1,440 pixels. The map and lesson requested no game engine, unrelated lesson or Three.js. Browser instrumentation observed no local XP or game-progress writes.
- Hosted visual acceptance, physical-device testing, and manual screen-reader testing remain pending.

## Performance

Same Cloud workspace and lockfile. Gzip uses level 6 and a zero timestamp, summed per file.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 720,914 | 721,432 | 200,891 | 201,083 |
| Total production output | 7,841,318 | 7,852,954 | | |
| Division route above cold map | | 16,233 | | 6,182 |

The initial entry grew by 192 gzip bytes. The division-specific lazy chunks account for 3,815 gzip bytes. Output grew from 161 to 163 files.
