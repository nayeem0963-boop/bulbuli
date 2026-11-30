# Phase 4.2B — Build a Number

## Lesson and map

Open **Place Value** on `/math` and choose **Start Place Value Lesson**, or visit `/math?lesson=place-value`. The existing `number.place-value` unit remains **Partial Coverage** because comparing multi-digit numbers and explaining which is larger are still out of scope. The map retains 12 units and four primary math activities.

- **Discover:** Squares represent ones, rods contain 10 squares, and grids contain 10 rows of 10 squares. The example 203 explains the zero in the tens position.
- **Understand:** Add and remove each denomination and see the total and expanded form. Trade 10 ones for a ten or 10 tens for a hundred without changing the total. The workspace is bounded at 0–999. Large groups show one block with a multiplier.
- **Guided practice:** Identify a digit by position, read blocks, build a target, and recognize expanded form. Wrong answers receive a strategy specific to the task. Correct answers display a worked explanation.
- **Independent practice:** A varied set covers the same four objectives. The lesson records responses and defers correctness, hints, and explanations until review. The independent builder shows the groups without displaying their calculated total.
- **Review:** Report guided first-try accuracy and independent accuracy. Show each independent answer, the correct answer and its explanation. Restart clears the attempt. All state lives in the current lesson session.

Both lessons share a centered, responsive layout with a five-step indicator, a prominent primary action, and a return link. The active lesson replaces the redundant Start Learning banner and catalog grid within the math dashboard. The surrounding subject shell and the existing map remain in place. Both lessons use English and Bangla, standard digits, keyboard and touch controls, visible focus, and localized accessible names. The workspace announces count or total changes. The block visuals use lightweight SVG at a common cell scale and no animation. No database, XP, mastery, game engines, or activity records changed.

## Files

- `src/catalog/place-value/` contains the lesson, block model, bilingual copy, scoped CSS and tests.
- `src/catalog/lessons/` contains the shared layout, step and action copy, and lesson-route identifiers. `src/catalog/counting/` retains its existing instructional and assessment behavior with the shared layout.
- `MathAcademyMap.jsx`, `SubjectDashboard.jsx` and `mathAcademy.js` integrate the lessons with lazy loading and localized loading and error states. Catalog and subject route tests cover both lesson URLs and the eager import boundary.
- `docs/qa/dist-baseline.txt` adds the six intentional lesson and shared assets to the production inventory.

## Validation

- Full suite: **713 passed, 0 failed, 1 existing U1–U7 TODO**. Lint and the production build passed. Git whitespace checks passed.
- Local Chromium verified keyboard navigation, zero, both trades, the 999 boundary, a guided retry, deferred independent scoring, restart and Back. The run recorded 3/4 guided first tries and 3/4 independent answers after one deliberate miss in each.
- Touch controls and layout passed at 1440×900, 768×1024, 390×844 and 360×740 in both languages and themes. Direct lesson navigation and reload opened Discover. Counting also completed all five stages with accurate scoring.
- The production request trace showed no lesson assets on the map. Opening place value loaded its own and the shared assets without requesting the Counting Lesson entry files. Counting loaded its own entry when opened. Neither lesson loaded math game or Three.js scripts. No progress or XP writes were observed, and the malformed legacy progress fixture was preserved.
- Hosted visual acceptance, physical-device touch checks and a manual screen-reader pass remain outstanding. Bangla mathematical terminology remains open for native-speaker educational review.

## Exact production bundle comparison

The pre-change baseline was built at `0f7582cefb130e620dab49caf770ad28e3c1a716`. Both builds used the same Cloud machine, dependency lockfile and production command. Sizes are bytes. Gzip was measured with level 6 and a zero timestamp.

| Asset | Before raw | After raw | Before gzip | After gzip |
|---|---:|---:|---:|---:|
| Arcade JavaScript | 530,715 | 523,701 | 162,731 | 160,698 |
| Arcade CSS | 191,105 | 189,033 | 37,838 | 37,448 |
| Counting Lesson JavaScript | 0 | 7,891 | 0 | 3,069 |
| Counting Lesson CSS | 0 | 1,581 | 0 | 646 |
| Place Value Lesson JavaScript | 0 | 11,468 | 0 | 4,147 |
| Place Value Lesson CSS | 0 | 1,366 | 0 | 576 |
| Shared lesson JavaScript | 0 | 1,741 | 0 | 843 |
| Shared lesson CSS | 0 | 1,266 | 0 | 601 |
| All production files | 7,951,642 | 7,967,869 | | |

The initial arcade JavaScript and CSS together shrank by **2,423 gzip bytes**. Opening a lesson from a cold cache adds **5,159 gzip bytes** for Counting or **6,167 gzip bytes** for Place Value, including the shared lesson files. The complete output grew by **16,227 raw bytes** and six files, from 141 to 147.
