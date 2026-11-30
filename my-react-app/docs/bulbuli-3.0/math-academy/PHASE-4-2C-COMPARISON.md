# Phase 4.2C — Compare and Order Numbers

## Lesson and integration

Open **Counting and Comparing** on `/math` and choose **Start comparison lesson**, or visit `/math?lesson=compare`. The lesson uses the existing `number.count-compare` unit. It remains **Partial Coverage** because the audited rearrangement and conservation objective still needs its own investigation. The Math Academy retains 12 units, four entry bands, and four primary catalog cards. Count the Apples and Build a Number keep their existing URLs.

| Stage | Experience |
|---|---|
| Discover | Compare three visually matched pairs of dot collections. Learn the meaning and orientation of `>`, `<`, and `=`. |
| Understand | Edit two numbers in 0–20, then choose 0–99 or 0–999. Small numbers can be counted as dots. Base-ten columns show the digits, and the result identifies the highest place that differs. |
| Guided practice | Compare objects, two-digit and three-digit numbers, and equal values. Order distinct numbers in both directions. Get a strategy after a wrong answer and a concise explanation after a correct answer. |
| Independent practice | Answer five generated questions, including equality and one ordering item. Comparisons and ordering use numeric values. Ordering sets contain distinct numbers. Correctness and hints are deferred. |
| Review | See guided first-try and independent accuracy, original questions, submitted and correct responses, and explanations. Restart resets the session. |

The lesson uses the shared LessonFrame and the extracted base-ten SVG block component from Build a Number. The frame is slightly wider with larger body text, stronger active-step styling, and a consistent primary action. The shared visuals are larger while keeping a responsive cell scale. Native inputs, keyboard-operable radio choices, touch targets and status announcements support interaction in English and Bangla. Both use standard digits and mathematical symbols. The lesson uses React session state and does not change any XP, database, mastery or game progress behavior.

## Files

- `src/catalog/comparison/` contains the lesson, question model, bilingual copy, CSS and tests.
- `src/catalog/lessons/BaseTenBlock.jsx` and `base-ten-block.css` share the existing SVG building block. The shared frame CSS and existing counting and place-value styles were adjusted.
- `lessonRoutes.js`, `MathAcademyMap.jsx` and `mathAcademy.js` add the lazy route and multiple lesson links under the existing unit. Dashboard and curriculum regressions cover the new route and catalog counts.
- `docs/qa/dist-baseline.txt` records the four intentional lesson and shared assets.

## Validation and limits

- Full suite: **718 passed, 0 failed, 1 existing U1–U7 TODO**. Lint and the production build passed. The Git whitespace check and production inventory test passed.
- Local production Chromium verified keyboard, zero, equality, both ordering directions, a guided retry, deferred independent feedback, review, restart, Back, direct URL, and refresh. The scripted attempt deliberately missed one question in each round and saw 5/6 guided first tries and 4/5 independent answers.
- Touch and responsive checks passed at 1440×900, 768×1024, 390×844, and 360×740 in English and Bangla and in both themes. Counting and Place Value ran through all five stages as regressions.
- On initial map load, Chromium requested none of the lesson assets. Opening comparison requested its entry and shared assets without fetching Counting or Place Value entry scripts. No math game or Three.js requests, XP or progress writes, or browser exceptions were observed.
- Physical-device touch, a manual screen-reader pass, native-speaker review of Bangla math terminology, and hosted visual acceptance remain outstanding.

## Exact production bundle comparison

Both builds used the same Cloud machine, lockfile and production command, with baseline `03dd3aea578b317dd2cca95efa76b3ff505a7428`. Values are bytes. Gzip sizes use level 6 and a zero timestamp.

| Asset | Before raw | After raw | Before gzip | After gzip |
|---|---:|---:|---:|---:|
| Arcade JavaScript | 523,701 | 524,168 | 160,698 | 160,806 |
| Arcade CSS | 189,033 | 189,033 | 37,448 | 37,448 |
| Shared lesson JavaScript | 1,741 | 1,741 | 843 | 843 |
| Shared lesson CSS | 1,266 | 1,320 | 601 | 617 |
| Counting JavaScript | 7,891 | 7,891 | 3,069 | 3,070 |
| Counting CSS | 1,581 | 1,584 | 646 | 645 |
| Place Value JavaScript | 11,468 | 11,143 | 4,147 | 4,011 |
| Place Value CSS | 1,366 | 1,195 | 576 | 501 |
| Shared Base-ten JavaScript | 0 | 470 | 0 | 339 |
| Shared Base-ten CSS | 0 | 168 | 0 | 146 |
| Comparison JavaScript | 0 | 13,170 | 0 | 4,543 |
| Comparison CSS | 0 | 2,158 | 0 | 822 |
| All production files | 7,967,869 | 7,983,863 | | |

Initial arcade JavaScript grew by **108 gzip bytes**, and its CSS size held steady. The cold comparison-route payload adds **7,310 gzip bytes**, including its shared assets. The production inventory grew from 147 to 151 files, for a total increase of **15,994 raw bytes**.
