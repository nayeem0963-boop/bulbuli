# Phase 4.2F — Number World final validation

## Executive summary

Number World includes four bilingual instructional lessons and an untimed mixed challenge. The owner previously confirmed that the hosted Phase 4.2E challenge rendered and gave correct guided feedback on an empty basket. This pass validated the five experiences on the production build, checked the scope against the Phase 4.0 audit, and refined zero wording, accessible progress, and return navigation. No curriculum unit, game, storage format, reward behavior or database change was added. The map still has 12 units, four entry bands and four primary Math catalog cards.

## Educational coverage

“Implemented” applies to the stated Number World objective. It does not imply mastery or full coverage of the parent curriculum unit. Source scope follows [Curriculum Coverage](CURRICULUM-COVERAGE.md) and the [Phase 4.0 audit](PHASE-4-0-AUDIT.md).

| Audited objective | Status | Number World evidence or next scope |
|---|---|---|
| Counting collections and matching quantity to numerals | Implemented | Count the Apples introduces one count per object and assesses 0–10. Number World repeats the skill in mixed sessions. |
| Zero as an absent quantity and as a place-value digit | Implemented | Empty basket, empty workspace, internal zero, zero on the number line, and equality at zero. |
| Ones, tens and hundreds | Implemented | Base-ten squares, rods and 10-by-10 grids represent 0–999. Learners construct and read numbers. |
| Place-value exchanges | Implemented | Trade 10 ones for a ten and 10 tens for a hundred, with the same total before and after. The current workspace teaches grouping toward larger denominations. |
| Expanded form | Implemented | Read and build expanded forms, including values with internal zeros. |
| Greater than, less than, equality | Implemented | Compare small collections and whole numbers through 999, including equality. Explain the highest differing place. |
| Ascending and descending order | Implemented | Order distinct whole numbers in both directions, without ambiguity from duplicates. |
| Number-line position and equal intervals | Implemented | Read marked positions on 0–10 and move on 0–20. Visual spacing and numeric values are independently testable. |
| Forward and backward movement | Implemented | Full jumps of 1, 2, 5 and 10 in the workspace. Guided and independent questions ask for endpoints. |
| Skip counting, increasing and decreasing patterns | Implemented | Equal-step sequences, missing positions and skip counting. Prompts state that the difference stays constant. |
| Counting and Comparing as a complete objective | Partial | Quantity and ordering are covered. Reasoning about conservation when objects are rearranged remains unavailable. |
| Rounding and estimation | Not yet implemented | The audited foundational gap remains. The existing place-value lesson teaches representation and expanded form. |
| General patterns and equations | Partial | Constant-step sequences are available. Balancing both sides and explaining rules beyond these sequences remain outside Number World. |
| Regrouping in operations, multiplication arrays, division with remainders | Deferred | Phase 4.3 builds on grouping, number lines and comparisons. |
| Persistent mastery and independent transfer over time | Deferred | Phase 4.7 requires multiple independent attempts demonstrating accuracy and understanding. Current results are session-only. |

## Mathematical and wording checks

- Verified model bounds, zero, object counts, and the identity between a number and its place-value decomposition for all values from 0 to 999. Checked exchanges for valid denominations and conservation.
- Verified numeric ordering, equality and distinct sort values, equal tick spacing, full jumps or boundary rejection, and constant differences in increasing and decreasing sequences. Seeded runs cover difficulty choices, skill balance and reproducibility.
- Exhaustively checked all 11 counting and all 1,000 expanded-form option sets in the mixed practice model. Tested comparison symbols for less, greater and equal. Each rendered option set has distinct choices and one valid answer.
- Checked first-attempt evidence, correct retries, independently recorded responses and observed-error recommendations. The browser attempt recorded Guided 7/8 first tries and 8/8 eventual success, and Independent 11/12 after deliberately missing one question in each mode.

## Refinements and accessibility

- Empty-basket feedback now explains that there are no apples and 0 represents none. It no longer describes counting invisible apples. The Bangla copy communicates the same idea. Related Bangla place-value phrasing and the English number-line interval explanation were clarified.
- Practice previously named its progress meter after the current question while its value counted completed questions. Its accessible name and value now both count completed questions. The heading still gives the current question number. A wrong guided attempt leaves the completion meter unchanged.
- Recommended lessons now offer a direct return to Number World Challenge alongside the learning-map link. This opens practice selection. A departed or refreshed session has no stored results to restore.
- Chromium’s accessibility tree exposed a named progress bar and current-question heading. Browser checks exercised visible focus and focus order through the lessons, localized control names, native choices, status updates and descriptions for mathematical visuals. Touch checks used 44 CSS-pixel controls. Indicators use labels, borders or shapes as well as color.
- Calculated contrast from the rendered theme variables. Text on the tested panel and card surfaces ranged from **10.56:1 to 13.31:1**. Accent text on cards measured **7.16:1** in light and **8.09:1** in dark. Focus color against cards measured **7.16:1** and **7.81:1**. These are sampled pairs, not a full accessibility conformance claim. Reduced-motion emulation found no active animations in the practice frame. No manual screen-reader or physical-device claim is made.

## Navigation, integrity and regression

Local Chromium ran through all five experiences, including both practice modes, retry, switching difficulty, direct URLs, reload, Back, and a recommendation round trip. Checks covered 1440×900, 768×1024, 390×844, and 360×740 in English and Bangla and both themes. Start Learning still jumps to the map. A valid saved Math Hero run still exposes Continue Learning at the existing game route. The browser test inspected that destination without playing the game.

No instructional interaction wrote XP or progress, and a malformed legacy progress fixture remained intact. No new storage keys or Supabase transactions were introduced. No game or Three.js scripts or GLB requests appeared on the instructional routes.

| Check | Result |
|---|---|
| Focused Number World, subject and existing isolation checks | 78 passed |
| Full suite | 730 passed, 0 failed, 1 existing U1–U7 TODO |
| Lint | Passed with 42 existing warnings |
| Production build and inventory | Passed |
| Review build | Passed with the existing large-chunk warning |
| Git whitespace | Passed |

## Production loading comparison

Both builds used the same Cloud machine and package lock. Baseline `dd70ac7cbd8e847af2f4e0469a5f6cc6a78abcc9`. The following gzip byte sums compress each requested JavaScript or CSS asset with level 6 and a zero timestamp. Homepage and map rows reflect all observed JavaScript and CSS requests. Lesson rows measure additional assets over a cold map load, including the shared assets needed by that lesson.

| Payload | Before gzip bytes | After gzip bytes | After shared gzip bytes |
|---|---:|---:|---:|
| Arcade entry JS and CSS | 198,698 | 198,698 | |
| Homepage JS and CSS | 533,306 | 533,307 | |
| Math map JS and CSS | 286,280 | 286,283 | |
| Count the Apples | 5,457 | 5,615 | 4,255 |
| Build a Number | 6,852 | 7,007 | 5,392 |
| Compare and Order Numbers | 7,807 | 7,963 | 5,714 |
| Number Lines and Patterns | 7,236 | 7,389 | 5,420 |
| Number World Challenge | 21,993 | 22,299 | 15,424 |

The practice-specific JS and CSS grew from **6,719** to **6,875 gzip bytes**. The cold practice route requested its own entry and shared dependencies. The four unrelated lesson entry scripts were absent. Homepage renderer requests matched the baseline. The map fetched no lesson entries. Warm same-document tests opened Counting again and reopened practice with **zero additional asset requests**. Counting to first-time practice navigation requested 10 additional assets totaling **18,044 gzip bytes**, and practice to first-time Comparison requested just its **2,249-byte** entry. Total production output went from **8,020,820** to **8,021,681 raw bytes**, with 159 files in both builds.

## Readiness and remaining acceptance

Number World is technically ready for hosted acceptance. Confirm the published preview, physical-device controls, and manual screen-reader reading order and feedback. Native-speaker educational review of Bangla copy is still outstanding.

After hosted acceptance, the first Phase 4.3 task should be a bilingual joining and take-away lesson for `arithmetic.add-subtract`. Start with small visible collections and connect each action to its equation. Use the existing base-ten blocks later to show why exchanging one ten for ten ones preserves quantity. Phase 4.3 implementation is outside this validation.
