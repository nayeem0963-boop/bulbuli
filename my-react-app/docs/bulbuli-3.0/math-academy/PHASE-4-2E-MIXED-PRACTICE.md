# Phase 4.2E — Number World Challenge

## Educational scope

Open the challenge above Foundation Explorer on `/math`, or visit `/math?practice=number-world`. Any learner can choose any option. The 12 audited units, four entry bands, four primary math catalog cards, existing game and lesson routes, and progress identifiers are preserved.

| Option | Guidance | Content |
|---|---|---|
| Foundation Practice | Ages 6–8 | Count 0–10, compare small collections, build tens and ones, fill a missing number, and make basic jumps. Independent practice also includes finding a marked number. |
| Growing Challenge | Ages 8–10 | Two-digit construction, digit values and expanded form, comparison and ordering, and skip counting. The independent set includes movement in both directions. |
| Mixed Challenge | Any learner who feels ready | Counting and all four skill areas, including three-digit place value, comparisons within 0–999, and increasing and decreasing patterns. |

Each Guided Practice session presents 8 questions, two per skill, and offers a strategy after a wrong response and an explanation after a correct response. Retries retain the first answer separately from the eventual correct answer. Each Independent Challenge presents 12 questions, three per skill, with hints and correctness deferred until review. Sessions have no timer.

Review shows first-try accuracy overall and by skill, eventual success for Guided Practice, actual responses, correct answers and explanations. A lesson recommendation appears only for a skill with an observed first-attempt error. Learners can retry with a fresh set, change options, open a recommended lesson or return to the map. Results are kept in React session state. No XP, storage migration, database, ranking or permanent mastery is involved.

## Implementation

The practice-specific model wraps the existing counting generator, place-value arithmetic and validator, comparison ordering and symbol checks, and number-line generator and validator. It sequences shuffled rounds with all four skill IDs, respects the chosen difficulty and accepts an injected random source for repeatable tests. Distinct types or values avoid identical questions. The question UI reuses the apple basket, editable base-ten blocks, comparison controls and SVG number line without importing any complete lesson screens. The challenge uses the shared centered lesson frame, native controls, a progress meter, announced guided feedback, and complete English and Bangla copy with standard digits.

Number Lines Understand now opens at 0 with a step of 2 and an increasing preview of `0 → 2 → 4 → 6 → 8`. The controls still prevent partial or out-of-range jumps.

- `src/catalog/number-world/` contains the practice view, questions, presentation, state model, bilingual copy, scoped CSS and automated tests.
- The existing lesson directories expose small reusable visual components. `LessonFrame.jsx` lets practice supply its own progress meter.
- `MathAcademyMap.jsx`, `SubjectDashboard.jsx` and `lessonRoutes.js` integrate the lazy practice route. Catalog and route regressions cover isolation, URL rendering and preserved counts.
- `docs/qa/dist-baseline.txt` records the practice assets and the shared lesson files that replace the four per-lesson stylesheets.

## Validation

- Full suite: **728 passed, 0 failed, 1 existing U1–U7 TODO**. Lint, production build, production-isolation test and Git whitespace checks passed.
- Local Chromium completed Guided Practice with a deliberate counting error and retry. Review showed 7/8 first attempts, 8/8 eventual correctness and a Counting lesson recommendation. Independent Challenge showed 11/12 after a deliberate comparison error, with the comparison recommendation and no feedback during the round.
- Chromium verified keyboard mode selection, touch input, restart, switching the practice option, direct URL, refresh and browser Back. Layout passed at 1440×900, 768×1024, 390×844 and 360×740 in both themes and languages. Counting, Place Value, Comparison and Number Lines passed their existing browser practice regressions.
- Neither the homepage nor the map requested the practice entry. Entering practice requested its entry and shared components without fetching the four lesson-screen entries. The map and practice requested no math-game or Three.js scripts. The existing homepage renderer request set matched the baseline. Storage instrumentation observed no progress or XP writes and preserved a malformed legacy fixture.
- Hosted visual acceptance, physical-device touch checks, manual screen-reader testing and native-speaker review of Bangla educational wording remain outstanding.

## Exact bundle comparison

Both production builds used the same Cloud machine, lockfile and build command. Baseline commit `9d24e63a7d1c9fd846db669d5d16eaaba21376a7`. Gzip sums use level 6 and a zero timestamp, compressed per file. Total production output is raw bytes.

| Payload | Before raw | After raw | Before gzip | After gzip |
|---|---:|---:|---:|---:|
| Arcade entry JavaScript and CSS | 713,834 | 714,541 | 198,457 | 198,698 |
| Number World entry JavaScript and CSS | 0 | 18,718 | 0 | 6,719 |
| Shared lesson assets used by the practice route | 3,699 | 38,882 | 1,943 | 15,274 |
| Total production output | 8,000,294 | 8,020,820 | | |

The baseline shared figure covers the previously shared lesson frame and Base-ten block assets. On a cold practice route the final browser trace requested the practice entry and 12 shared assets beyond the map, **21,993 gzip bytes**. Initial arcade payload grew by **241 gzip bytes**. Total production output increased by **20,526 raw bytes**, from 153 to 159 files.
