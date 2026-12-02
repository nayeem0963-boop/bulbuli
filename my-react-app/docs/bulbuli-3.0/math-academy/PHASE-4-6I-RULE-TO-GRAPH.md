# Phase 4.6I — From Rule to Graph

Baseline `168d0094023404ad63b2ddfe5838df46a1e88399`, after hosted acceptance of percentages, equation balance and chart reading. In Math Academy, expand **Advanced Problem Solver → Algebraic Models and Graphs** and choose **Start From Rule to Graph**, or visit `/math?lesson=from-rule-to-graph`.

## Lesson

The learner starts with `y = 2 × x + 1` and finds that input 3 gives output 7. Changing the step size, starting value or selected input updates the rule, the table, and the graph at the same time. Both axes use fixed scales, and the matching row and point remain distinct without relying on color.

Guided and independent practice use a missing table value and omit its matching point from the graph until Review. Review shows the first response, the completed representations and a worked substitution. A zero step size gives a horizontal line, and input zero isolates the starting value. The graph has a semantic table equivalent.

The bilingual lazy lesson uses the existing visual-choice frame and tab-local journey. The workspace covers nonnegative integer inputs 0–4 and step sizes and starting values 0–3. It does not cover negative coordinates, arbitrary real inputs or choosing a real-world model.

## Validation
Full suite: 789 passed, 0 failed and one existing U1–U7 TODO. Lint, production build, bundle isolation and whitespace checks passed.

Model tests cover all workspace rules, fixed graph bounds, starting values, constant step sizes and deterministic practice. Local Chromium verified the workspace, hidden and revealed assessment points, retries, review, restart, keyboard, emulated touch, direct links and Back. It exercised English and Bangla in both themes at 360, 390, 768 and 1,440 pixels. The map and lesson requested no game engine or Three.js, and browser instrumentation observed no local XP or legacy progress writes. Hosted visual acceptance, physical devices and manual screen-reader testing remain pending.

## Performance

Production builds used the same workspace and lockfile. Gzip sums per file at level 6 with a zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 729,919 | 730,449 | 203,240 | 203,405 |
| Total production output | 7,961,614 | 7,967,864 | | |
| Rule-to-graph route above cold map | | 16,104 | | 7,277 |

The initial entry grew by 165 gzip bytes. The lesson-specific chunks account for 2,463 gzip bytes. Output grew from 191 to 193 files.
