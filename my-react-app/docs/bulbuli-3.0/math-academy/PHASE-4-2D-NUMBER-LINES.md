# Phase 4.2D — Number Lines and Patterns

## Curriculum placement

The Phase 4.0 roadmap proposes equal-interval number lines for representing movement. The coverage document locates counting and numeral connections in `number.count-compare` and sequences and missing values in `algebra.pattern-equation`. One introductory lesson serves both existing units. The multiplication audit also identifies skip counting as related practice. This lesson introduces equal jumps and patterns before formal multiplication or equations.

Open either **Counting and Comparing** or **Patterns and Equations** on `/math` and choose **Start Number Lines and Patterns**, or visit `/math?lesson=number-lines`. Both units retain Partial Coverage because conservation under rearrangement and balancing equations are outside this lesson. The map retains 12 units and four primary math catalog cards. Existing game routes and progress identifiers are preserved.

## Lesson

| Stage | Experience |
|---|---|
| Discover | Read equally spaced positions on 0–10. Starting at zero, count intervals and note how the value changes when moving right or left. |
| Understand | Choose a position on 0–20 or move a full step of 1, 2, 5 or 10. A directional arrow and an announced result show where the jump starts and ends. Preview an increasing or decreasing sequence from the marker. Moves that would leave the line are unavailable. |
| Guided practice | Find a marked number, make several equal jumps, fill a middle blank, extend increasing and decreasing patterns, and skip count. Receive a strategy for a retry and an explanation after a correct answer. |
| Independent practice | A generated question covers each objective. Prompts specify a constant change, and a visible adjacent pair makes that change unambiguous. Answers and explanations are deferred until review. |
| Review | See guided first-try and independent accuracy, submitted responses, correct answers and explanations. Restart clears the session. |

The pure numeric model sets equal spacing by interpolating between SVG endpoints, keeping numerical values separate from screen coordinates. Control labels and narrated SVG descriptions provide keyboard and screen-reader equivalents for the line and marker. Touch and keyboard use the same native controls. The lesson supports English and Bangla, standard digits, both themes and no motion. Lesson state is session-only and does not write progress, XP or mastery.

`src/catalog/number-lines/` contains the lazy lesson, bilingual copy, scoped visuals, question model and tests. The catalog, lesson route identifiers and route tests add the two map links and direct lesson URL. The production inventory records the two new lazy assets.

## Validation

- Full suite: **724 passed, 0 failed, 1 existing U1–U7 TODO**. Lint and production build passed. Git whitespace and production inventory checks passed.
- Local Chromium verified equal tick spacing, full jumps in both directions, zero and bounds, a guided retry, deferred feedback, review, restart, Back, direct navigation and refresh. An intentional error in each round produced 5/6 guided first tries and 5/6 independent answers.
- Touch and layout checks passed at 1440×900, 768×1024, 390×844 and 360×740 in both languages and themes. Counting, Place Value and Comparison ran through all five stages as regressions.
- The map requested no lesson assets. Opening Number Lines loaded its lazy entry and shared frame without loading the other lesson entries or any math-game or Three.js scripts. Browser instrumentation observed no XP or progress writes.
- Hosted visual acceptance, physical-device touch checks, a manual screen-reader pass and native-speaker review of Bangla instructional wording remain outstanding. The workspace uses nonnegative whole numbers and the sequence questions use constant steps.

## Exact production bundle comparison

Both builds used the same Cloud machine, lockfile and production command, with baseline `8fe7b912e39ad98b87c49608a0b31cb339e41e9b`. Sizes are bytes, with gzip level 6 and a zero timestamp.

| Asset | Before raw | After raw | Before gzip | After gzip |
|---|---:|---:|---:|---:|
| Arcade JavaScript | 524,168 | 524,801 | 160,806 | 161,009 |
| Arcade CSS | 189,033 | 189,033 | 37,448 | 37,448 |
| Shared lesson JavaScript | 1,741 | 1,741 | 843 | 841 |
| Shared lesson CSS | 1,320 | 1,320 | 617 | 617 |
| Number Lines JavaScript | 0 | 14,363 | 0 | 4,759 |
| Number Lines CSS | 0 | 1,435 | 0 | 592 |
| All production files | 7,983,863 | 8,000,294 | | |

The initial arcade payload grew by **203 gzip bytes**. The new lesson and its shared assets add **6,809 gzip bytes** on a cold lesson entry. Output grew by **16,431 raw bytes** and two files, from 151 to 153.
