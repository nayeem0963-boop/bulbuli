# Phase 4.2A — Count the Apples

## Implementation

From `/math`, open **Counting and Comparing** and choose **Start counting lesson**. The lesson uses the existing `number.count-compare` unit and opens at `/math?lesson=counting` inside the existing subject dashboard. The unit remains **Partial Coverage** because comparing groups and testing conservation under rearrangement are future content. Place value remains unavailable. The four primary Math catalog cards and all 12 curriculum units are preserved.

| Step | Learner experience |
|---|---|
| Discover | Count 3 apples one at a time. The last number names the total. |
| Understand | Add or remove apples from a collection of 0–5. The count updates in an announced status, and an empty basket illustrates zero. |
| Guided practice | Count three collections in the 1–5 range. An incorrect answer prompts a one-object-at-a-time counting strategy and a retry. |
| Independent practice | Answer five randomized questions. The first two use distinct counts within 1–5. The last three include 0 and two distinct counts within 6–10. Feedback is deferred until Review. |
| Review | See first-try guided accuracy, independent accuracy and each independent answer alongside its actual count. Restart resets the current session. |

SVG apples and answer validation both use the same count. Answers are native radio controls with exact integer validation, visible focus, and a selection indicator that also uses an outline and underline. Full English and Bangla copy includes prompts, feedback, totals, chart-free review and accessible object labels. Both languages use standard numerals. The visuals use no animations or external assets.

The lesson keeps its state in React. Opening the lesson or restarting begins a new session. The lesson does not award XP, persist mastery or migrate any game progress. No existing game engines or records changed.

## Files

- `src/catalog/counting/CountingLesson.jsx`, `counting.css` and `countingText.js` implement the localized lesson and responsive controls.
- `src/catalog/counting/counting.js` defines the stable unit reference, bounded question generation, exact answer checking and review summary. `counting.test.js` covers both locales, seeded variation, zero and scoring.
- `src/catalog/MathAcademyMap.jsx`, `mathAcademy.js` and `math-academy.css` add the existing unit's lesson link and partial availability.
- `src/catalog/mathAcademy.test.js` and `subjectRoutes.runtime.test.js` cover the existing map, catalog counts, bilingual direct lesson URLs and dependency boundaries.

## Verification

- Full automated suite: **708 passed, 0 failed, 1 existing U1–U7 TODO**. The production inventory and eager import checks passed.
- Lint: passed with 42 warnings. Production build and Git whitespace checks passed.
- Local headless Chromium verified the production build. Keyboard Tab, Enter and radio arrow keys operated the lesson. Removing all apples showed zero and an explicitly empty basket.
- The browser run intentionally missed one guided item and one independent item. The review showed 2/3 guided first tries and 4/5 independent answers. The independent step withheld hints; Restart cleared the review, and browser Back returned to the map.
- Chromium touch events exercised add, remove and guided answers in both languages and themes. At 1440×900, 768×1024, 390×844 and 360×740, there was no horizontal overflow and answer targets were at least 44 CSS pixels wide.
- Browser storage instrumentation observed no progress or XP writes during the lesson. An existing malformed progress entry stayed byte-for-byte intact. Network capture found no math-game engine or Three.js requests.
- Physical-device touch testing, a manual screen-reader pass and hosted owner review remain outstanding. Bangla lesson phrasing remains open for native-speaker educational review.

## Exact production bundle comparison

Both builds used the same Cloud machine, lockfile and production build command. The baseline was captured before editing at `c28bd39f24d30c802b838d4a638bd058838278b2`. All sizes are bytes. Gzip sizes use level 6 and a zero timestamp.

| Artifact | Baseline raw | Phase 4.2A raw | Raw difference | Baseline gzip | Phase 4.2A gzip | Gzip difference |
|---|---:|---:|---:|---:|---:|---:|
| Arcade JavaScript | 520,839 | 530,715 | +9,876 | 159,750 | 162,731 | +2,981 |
| Arcade CSS | 188,834 | 191,105 | +2,271 | 37,415 | 37,838 | +423 |
| All production files | 7,939,495 | 7,951,642 | +12,147 | | | |

The hash-masked production inventory contained the same 141 files in both builds. The lesson ships in the existing arcade chunks.

Phase 4.2A is approved for publication to `bulbuli-3-foundation` for hosted visual review.
