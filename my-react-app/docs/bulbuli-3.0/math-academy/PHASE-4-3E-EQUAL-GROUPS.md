# Phase 4.3E — Build Equal Groups

Baseline commit `8539b17309b65e1c1a19684f83b504fcd3b34ccc`. Open **Multiplication and Division** on the Math Academy map and select **Start Build Equal Groups**, or visit `/math?lesson=equal-groups`.

## Lesson

The five-stage English and Bangla lesson treats the first factor as the number of rows and the second as the number of objects per row. Learners see 3 rows of 4, read the repeated addition, and swap factors to see 4 rows of 3. The shape changes and the total stays 12.

- The workspace supports 1–5 rows and 1–5 objects per row. It uses CSS grid, native controls, and localized model descriptions and equation announcements.
- Two guided questions give targeted retry hints for the row count, objects per row, or total. Four generated independent items keep feedback until Review. Review gives first-try scores, actual answers, and worked equations. Restart clears the current attempt.
- The lazy lesson lives in `src/catalog/arrays/` and uses the shared LessonFrame and per-tab journey. The existing unit ID, four Math cards, game routes and account XP behavior are preserved. Division models and remainders are outside this lesson.

## Validation

- Automated model tests cover all 25 workspace configurations, swapped factors, exact answers, repeated addition and deterministic question generation. Full suite: 751 passed, 0 failed, 1 existing U1–U7 TODO. Lint, production build and whitespace checks passed.
- Local Chromium verified map launch, browser Back, direct links, reload, keyboard, emulated touch, factor swapping, guided retry, feedback deferred until Review, and restart. It checked English and Bangla in both themes at widths of 360, 390, 768 and 1,440 pixels. The map and lesson made no game-engine or Three.js requests. Hosted acceptance, physical-device testing, and manual screen-reader testing remain pending.

## Performance

Same Cloud workspace and lockfile. Gzip uses level 6 and a zero timestamp, summed per asset.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 720,342 | 720,914 | 200,779 | 200,891 |
| Total production output | 7,832,359 | 7,841,318 | | |
| Lesson route above cold map | | 12,728 | | 5,148 |

The initial entry grew by 112 gzip bytes. The lesson's own lazy chunks account for 3,170 gzip bytes. Output grew from 159 to 161 files.
