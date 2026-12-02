# Phase 4.3A — Join and Take Away

## Educational scope and entry

The Number World technical handoff was verified at `29a85e697252f5e21b4721927f5d3afd60c0669e`. The owner's Phase 4.3A request authorizes this implementation. The roadmap and curriculum coverage place the lesson under `arithmetic.add-subtract`.

Open **Addition and Subtraction** on `/math` and choose **Start Join and Take Away**, or visit `/math?lesson=join-take-away`. Suggested entry is ages 6–8, with flexible access. The unit remains **Partial Coverage** because regrouping and using inverse operations to check answers are outside this lesson. The map retains twelve units, four entry bands, four primary Math catalog cards, and every previous game and lesson link.

| Stage | Concept and use |
|---|---|
| Discover | Explain the meaning of +, − and =. Inspect worked examples for joining, taking away, adding and removing zero, and removing the whole group. |
| Understand | Choose a starting quantity and how many apples to add or remove. Distinct group labels and a dashed Taken Away panel separate removed apples from those left. The equation and a reused number line agree on the result. |
| Guided practice | Work through six visual, equation-matching, symbolic and everyday questions. Retry after a strategy tied to the action or zero case. A correct response gives a worked explanation. |
| Independent practice | Work through eight generated questions, four addition and four subtraction, with four representations per operation. There is no timer or correctness feedback before review. |
| Review | See submitted responses and correct answers, first-attempt scores by operation, eventual Guided correctness, worked explanations and recommendations based on first-attempt errors. Restart clears results. The learning-map link is available throughout. |

All quantities and results stay within 0–20. Changing the starting quantity or operation reduces an out-of-range change to the allowed maximum. Take-away results are nonnegative. The lesson introduces neither negative numbers nor formal regrouping.

## Implementation and validation

- `src/catalog/join-take-away/` contains the lesson, model, English and Bangla copy, scoped CSS and tests. It reuses the shared LessonFrame, counting Basket and SVG NumberLine without importing full lesson screens.
- `MathAcademyMap.jsx`, `mathAcademy.js` and `lessonRoutes.js` add the existing-unit link and lazy route. Catalog and runtime tests cover direct URLs, launch links, preserved counts and eager-import isolation. `docs/qa/dist-baseline.txt` records two lesson output files and a shared counting model chunk.
- Tests checked all 462 legal starting-quantity and change combinations across both operations. For each combination, symbolic and equation-matching choice sets contain four unique options and one correct answer. Seeded tests verify balance, bounds, representation coverage and accurate review totals.
- Full suite: **736 passed, 0 failed, 1 existing U1–U7 TODO**. The focused lesson, Number World and production-isolation run passed **51** tests. Lint passed with 42 existing warnings. Production build and Git whitespace checks passed.
- Headless Chromium verified keyboard, touch, bilingual symbols and labels, light and dark themes, direct URLs, reload, and Back. Layout passed at 1440×900, 768×1024, 390×844 and 360×740. Browser checks verified counts and equations at 0 and 20 and a nonnegative subtraction bound. A deliberate miss in each round yielded 5/6 guided first tries, 6/6 eventual guided correctness, and 7/8 independent first tries, with no independent feedback before review. Restart returned to Discover.
- The existing Counting, Place Value, Comparison, Number Lines and Number World Challenge flows passed browser regression. No game scripts, Three.js, GLB or unrelated lesson entries were requested by the new lesson. Storage instrumentation observed no XP or progress writes and preserved a malformed pre-existing progress fixture. State is session-only. No database, storage format, or reward behavior changed.

These are local browser checks, including emulated touch. Hosted visual acceptance, physical-device checks, manual screen-reader testing and native-speaker review of Bangla educational terminology remain outstanding. Future mastery remains a separate decision requiring multiple independent demonstrations.

## Exact bundle measurements

Before and after used the same Cloud machine, lockfile and production build command. Gzip sums use level 6, a zero timestamp and per-file compression. The cold lesson trace compares additional JS and CSS requests to the existing map route. Shared files listed below include only those observed on the lesson route.

| Asset | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade JavaScript | 525,508 | 526,196 | 161,250 | 161,446 |
| Arcade CSS | 189,033 | 189,033 | 37,448 | 37,448 |
| Join and Take Away entry JS and CSS | 0 | 16,286 | 0 | 5,652 |
| Shared assets on the cold lesson route | | 19,916 | | 7,802 |
| Total production output | 8,021,681 | 8,038,720 | | |

The initial arcade payload grew by **196 gzip bytes**. The cold lesson added **13,454 gzip bytes** over the map, including its shared dependencies. Total production output grew by **17,039 raw bytes**, from 159 to 162 files. Phase 4.3B remains outside this delivery.
