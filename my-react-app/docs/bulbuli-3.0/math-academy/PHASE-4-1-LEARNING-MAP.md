# Phase 4.1 — Interactive Math Academy Learning Map

## Cloud synchronization

The cloud checkout initially had local branch `work` at `a79bd81575b39ad1818fc0d625316d15c553d0c1` and three untracked Phase 4.0 documents. I copied all three byte-for-byte to a temporary directory outside the checkout and verified SHA-256 checksums before and after switching. GitHub's fetched `origin/bulbuli-3-foundation` tip was the owner-accepted `759fa69ee648e79d093224695f93d771016e1ee2` (`Add Bulbuli subject learning dashboards`). I created the local implementation branch `phase-4.1-math-academy` at that exact commit. The switch carried the planning documents forward without collisions or changes.

The synchronized checkout contained `SubjectDashboard.jsx`, `subjectDashboardData.js`, `subjectDashboardData.test.js`, `useSubjectProgress.js` and `PHASE-3-2-SUBJECT-DASHBOARDS.md`. The dashboard, catalog and subject navigation regression run passed 25 tests before implementation. The owner confirmed hosted Phase 3.2 acceptance.

## Implementation

The existing `/math` subject shell now uses the Math Academy title and renders four suggested entry bands above the existing catalog groups. `mathAcademy.js` holds the 12 stable audited unit/skill IDs, localized titles and objectives, prerequisite IDs, supported objectives, future content, availability and references to canonical catalog entry/mode IDs. Each unit opens with a native, keyboard-accessible disclosure. Details explain what learners can practice and what remains to be built. There is no required order. The Start Learning action jumps to the map. The standard browser back stack handles that jump and existing game navigation.

| Suggested entry band | Audited units and availability |
|---|---|
| Foundation Explorer · 6–8 | Counting and Comparing — Coming Soon. Place Value — Coming Soon. Addition and Subtraction — Partial Coverage. |
| Confident Calculator · 8–10 | Multiplication and Division — Partial Coverage. Shape Properties — Learn & Practice. Geometry and Measurement — Partial Coverage. Money and Time — Partial Coverage. |
| Mathematical Thinker · 10–12 | Fractions and Decimals — Partial Coverage. Percentages, Ratios and Rates — Partial Coverage. |
| Advanced Problem Solver · 12–14 | Patterns and Equations — Partial Coverage. Data, Statistics and Reasoning — Partial Coverage. Algebraic Models and Graphs — Practice Available. |

The brief’s three-items-per-band outline combines measurement with money and time and splits fraction and decimal content. The map preserves the audited `geometry.measure`, `applied.money-time`, `number.fraction-decimal` and `applied.proportion` units as authored. The resulting band counts are 3/4/2/3. Pre-algebra and equation solving remain together in the audited patterns unit. Advanced models retain their own unit.

Shape Explorer earns the Learn & Practice label for the existing explore, rotate, sort and challenge interactions. Its detail explicitly lists limited shape variety and missing independent checks. Partial Coverage indicates that existing activities cover a subset of the objective. Practice Available identifies an exercise path without a guided instruction sequence for the unit. Coming Soon units describe the future objective and offer no launch control.

The map resolves existing links from the catalog and registry. It opens Math Hero Starter, Pro and Pro+ under their current game routes, Math Master and Shape Explorer at their current routes, and Adventure Run through `/games/bouncy-hop?track=count`. The four primary catalog cards and their existing mode picker links remain available. The map links to supported activity entry points and does not set game difficulty. Existing game records, IDs, badges and XP behavior remain intact.

The map consumes the existing read-only per-player dashboard snapshot. A valid unfinished Math Hero run shows its saved level and question with Continue Learning. A valid Math Master best accuracy is shown as a level-specific personal best. Missing, malformed or completed run records do not produce a false Continue state. XP, plays, scores and stars are not interpreted as skill evidence. Unit interaction leaves storage and XP alone.

English and Bangla cover map titles, objectives, suggestions, disclosures, availability, status and accessible names. All displayed Math Academy numerals use 0–9, including the embedded catalog card text. Existing game localization still applies after launch. Math Master links explicitly flag its English questions and explanations. The map uses scoped CSS, system UI components and a small inline chevron. It has no new dependencies or assets.

## Files

- `src/catalog/mathAcademy.js`, `MathAcademyMap.jsx` and `math-academy.css` define metadata, rendering and responsive styles.
- `src/catalog/SubjectDashboard.jsx`, `SubjectPage.jsx` and `CatalogTile.jsx` integrate the map and optionally normalize displayed numerals. The tile's default presentation still applies outside Math Academy.
- `src/catalog/mathAcademy.test.js`, `subjectRoutes.runtime.test.js` and `src/learning/tests/importGraph.js` cover prerequisite and mode behavior, route rendering, read-only evidence and eager dependency traversal.
- `src/learning/tests/isolation-build.test.js` handles the foundation SVG inventory discrepancy. The 4,056-byte Cloud checkout copy of `learning-robot.svg` falls below Vite's 4 KiB inlining threshold. The check verifies the equivalent embedded SVG against source when it is below that threshold and keeps the remaining inventory and isolation assertions exact. Neither the SVG nor the checked-in inventory was edited.
- This report. All three Phase 4.0 documents remain byte-for-byte intact.

## Validation

| Check | Result |
|---|---|
| Foundation catalog, dashboard and navigation checks before implementation | 25 passed |
| Focused Math Academy, catalog, dashboard and subject navigation tests | 29 passed |
| World Explorer, review and production isolation checks | 41 passed |
| Full automated suite | 704 passed, 0 failed, 1 existing U1–U7 TODO |
| Lint | Passed with 42 warnings |
| Production build | Passed |
| Review build | Passed with the existing large-chunk warning |
| Git diff whitespace | Passed |

Automated checks exercised bilingual route rendering, flexible disclosures, stable IDs and prerequisite integrity, all six game/mode links, four primary Math cards, existing subject navigation, missing/malformed/finished run handling, read-only progress and static import boundaries.

Chromium 156 headless exercised the production preview locally. Desktop, tablet and both mobile viewport sizes (1440×900, 768×1024, 390×844 and 360×740) had no horizontal overflow with all units expanded, in both languages and themes. Summary targets were at least 44 CSS pixels. A real keyboard Enter toggled a unit, the focus outline was visible and Tab reached its activity. The Start link moved to the map, browser Back restored the dashboard location, and launching Shape Explorer followed by Back returned to the map. Network capture before the explicit game launch found no Math game engine or Three.js renderer requests. Storage instrumentation observed no progress or XP writes while using the map. These are local headless browser results. Hosted Phase 4.1 acceptance, physical touch device checks and a manual screen-reader pass remain pending.

## Exact production comparison

The pre-code-change and final builds used the same Cloud checkout environment, Node 24.22.3, npm 11.19.1, lockfile and production command. Sizes are bytes. Compressed measurements use gzip level 6 with a zero timestamp. Output names below identify the measured chunks.

| Artifact | Before raw | After raw | Raw change | Before gzip | After gzip | Gzip change |
|---|---:|---:|---:|---:|---:|---:|
| Arcade JS (`arcade-entry-Dv5Xu5m6.js` → `arcade-entry-C88w2N0w.js`) | 503,001 | 520,839 | +17,838 | 153,983 | 159,750 | +5,767 |
| Arcade CSS (`arcade-entry-DTioug3a.css` → `arcade-entry-BbvMWvVG.css`) | 186,091 | 188,834 | +2,743 | 36,824 | 37,415 | +591 |
| All JavaScript | 3,294,919 | 3,312,757 | +17,838 | | | |
| All CSS | 605,074 | 607,817 | +2,743 | | | |
| All production files | 7,918,914 | 7,939,495 | +20,581 | | | |

Both builds emitted 141 files. Hash-masked inventories match exactly before and after. The only GLB remains `models/bulbuli.glb`, SHA-256 `c67d73cc7eaccb25d40b193fd6d319cae8446f23ed713756b1cb327a08b004ea` in both builds. No deleted wildlife assets returned.

## Educational review and Phase 4.2

Review Bangla terminology for place value, regrouping, division remainders, fraction hundredths, rates and levels of geometric classification. Review the circle convention, square–rectangle inclusion, equivalent representations and the English Math Master bank before connecting them to mastery. Confirm entry guidance with learners who enter outside the recommended age band.

Start Number World with `number.count-compare` and `number.place-value`. Use lightweight counters, a number line and movable or button-driven place-value blocks. Author bilingual worked explanations, gradual hints and independent items with rearranged sets and internal zeros. Keep mastery criteria tied to accuracy and explanations over multiple independent attempts, with a delayed check. Verify keyboard alternatives, read-aloud labels and numeral rendering before reclassifying either unit as available.
