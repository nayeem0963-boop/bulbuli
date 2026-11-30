# Phase 3.2 — Subject Learning Dashboards

## Implementation summary

The five existing subject pages now present organized dashboards using the canonical learning catalog and existing `CatalogTile` launch paths. The four core activity counts remain Math 4, Coding 3, Typing 2, and Creative Design 1; Discovery Corner remains supplemental with 2 primary activities. No game, curriculum engine, XP policy, database schema, or Supabase integration was changed.

The route-to-discipline repair remains intact. `App.jsx` now also passes the current guest or signed-in player ID through the existing route factory so a dashboard can read the correct local progress record.

## Dashboard architecture and activity organization

`SubjectPage.jsx` continues to own the localized subject shell, header, description, count, Discovery no-XP note, Letter Hop cross-link, and home navigation. The reusable `SubjectDashboard.jsx` groups the canonical entries and renders their existing catalog tiles. It does not create a second activity registry. Multi-mode tiles continue to use the existing home route and `ModePicker`; activity route IDs are unchanged.

- **Math Academy:** Math Hero and Shape Explorer are grouped as number and shape foundations; Adventure Run is grouped around multiplication practice and includes a direct Multiplication Hop link; Math Master is grouped as advanced problem solving. Letter Hop remains available in Adventure Run’s picker and as the existing supplemental Discovery cross-link.
- **Coding Academy:** HTML Architect and Pro Coder are grouped under HTML web development; RoboForge is grouped under computational thinking. Descriptions only rely on the learning objectives already stated in the catalog.
- **Typing Academy:** Key Quest is the primary structured path. Sky Typewriter is presented separately as optional play-based practice. The Bangla interface text does not claim Bangla typing instruction.
- **Creative Design Studio:** 3D Game Studio remains the only playable activity. Roadmap ideas are not shown as activities or counted.
- **Discovery Corner:** Sky Explorer is labeled as structured science; World Explorer is labeled as XP-free exploration. The main count remains two and the supplemental Letter Hop cross-link remains outside that count.

Each dashboard includes a Start Learning or Continue Learning action and retains the Bulbuli home link. Discipline accents use blue, green, amber, purple, and teal/neutral respectively. CSS centers the content, spaces grouped cards, gives the primary controls visible focus styling, and stacks the primary action on narrow viewports. Existing light/dark theme behavior is retained.

## Progress and recommendations

`useSubjectProgress.js` is a read-only adapter for the existing `bulbuli.tutorial-progress.v1.<playerId>` local record. It listens for the established `bulbuli:game-progress` event and browser storage updates; it never repairs, migrates, or writes records. It does not import the XP writer module. Dashboard navigation does not call progress, XP, or transaction writers.

Typing recommendations are shown only when Key Quest contains supported lesson-star records or a positive saved best WPM. Completed lessons are counted from the existing `home` and `words` lesson definitions; WPM is displayed as a personal best, not as mastery. Continue opens Key Quest, whose existing screen selects the next lesson or practice activity. Math shows Continue only for a structurally valid saved Math Hero run. Play counts, aggregate XP, and best scores alone do not unlock Continue. Missing or malformed guest and account records resolve to Start Learning. No completion percentage is fabricated.

The existing local progress format is keyed by the current player ID in browser storage. This change does not add cloud synchronization or alter how signed-in records are stored.
When the active player ID changes, the hook reads that ID's record before rendering its progress, so the previous learner's metrics are not shown during the transition.

## Files changed

- Added `src/catalog/SubjectDashboard.jsx`.
- Added `src/catalog/subjectDashboardData.js` and `src/catalog/subjectDashboardData.test.js`.
- Added `src/catalog/useSubjectProgress.js`.
- Updated `src/App.jsx`, `src/arcade/text.js`, `src/catalog/SubjectPage.jsx`, and `src/catalog/subjectRouteElements.js`.
- Updated `src/catalog/subject-page.css`.
- Expanded `src/catalog/subjectRoutes.runtime.test.js` and adjusted `src/catalog/subjectRoutes.test.js` for the dashboard component boundary.
- Updated the `src/App.jsx` entry in `docs/qa/phase-3-1-untouched.sha256` to its current canonical-text hash. No other protected baseline entry changed.
- Added this report.

No game implementations, registry entries, stable activity IDs, progress keys, achievements, reward code, Supabase files, migrations, assets, or MathArmy files were modified.

## Automated validation

| Check | Result |
| --- | --- |
| Focused dashboard, route runtime, and route-contract tests | 10 passed, 0 failed |
| Full `npm test` | 701 total: 700 passed, 0 failed, 1 existing U1–U7 TODO; exit code 0 |
| `npm run lint` | Passed (exit code 0); existing warnings remain in unrelated files |
| `npm run build` | Passed; 3,119 modules transformed |
| `npm run build:review` | Passed; 675 modules transformed; existing >1 MB review-chunk warning remains |
| `git diff --check` | Passed |

The XP-policy test remains marked TODO and reports the pending U1–U7 decision. It was not resolved or activated. Existing route tests render all five actual route elements in English and Bangla, verify headings, descriptions, counts and activity identities, direct-load/refresh output and SPA navigation without stale discipline state. Dashboard fixture tests verify Key Quest recommendations, malformed/missing records, account-key isolation, unchanged catalog counts, and that dashboard rendering makes no game-progress or XP writes. Existing production isolation and World Explorer XP-isolation tests also pass as part of the full suite.

## Bundle and performance comparison

The latest recorded pre-dashboard artifact measurement in `PHASE-3-1-HOMEPAGE-NAVIGATION.md` was from Phase 3.1, before the 3.1.3 route repair. The exact pre-Phase-3.2 `888ca82` bundle sizes were not archived, so the delta below is a cumulative comparison and must not be attributed solely to this dashboard work.

| Artifact | Last recorded Phase 3.1 | Current Phase 3.2 build | Cumulative difference |
| --- | ---: | ---: | ---: |
| `arcade-entry` JavaScript, raw | 482,148 bytes | 498,119 bytes | +15,971 bytes |
| `arcade-entry` JavaScript, gzip | 147,607 bytes | about 154,010 bytes | about +6,403 bytes |
| `arcade-entry` CSS, raw | 183,405 bytes | 186,091 bytes | +2,686 bytes |
| `arcade-entry` CSS, gzip | 36,225 bytes | about 36,900 bytes | about +675 bytes |

Vite reports rounded gzip sizes. The production build file inventory remains at the existing baseline (142 files); the build-isolation assertion passes. No new game-engine or renderer chunk was added for a dashboard. Three.js remains in its existing separate chunks, but browser network capture could not verify runtime requests in this pass. The review build remains a separate nonproduction artifact and retains its existing large-chunk warning.

## Browser and visual verification

The documented development command started Vite successfully at `http://localhost:5174/` (Vite also printed its local network addresses). The host-side HTTP request failed with a socket-access restriction. The in-app browser opened the root URL and a 1440×900 homepage screenshot was captured, but the page showed the legacy catalog homepage rather than a verifiable current foundation build. Direct navigation to `/math` stayed at the root; navigation to the server-emitted network address timed out. No further network troubleshooting was attempted.

As a result, the screenshot is not valid evidence for the Phase 3.2 UI and was not saved as a repository screenshot. The following visual/device checks remain unperformed: dashboard screenshots, visual overflow and clipping at desktop/tablet/mobile sizes, actual touch/keyboard operation, and live asset/network inspection. Automated route rendering and the CSS responsive rules were checked; they are not represented as manual or device testing.

## Remaining risks and recommendations

- **Owner visual acceptance remains pending.** Recheck the dashboard on the hosted preview, including mobile widths, focus traversal, and the saved-progress Continue state.
- Progress summaries intentionally cover only formats that can be interpreted safely. Other activities retain their existing in-game progress displays; the dashboards do not infer mastery from incomplete records.
- Capture a pre-Phase-3.2 build artifact at the exact review commit in the next performance comparison so dashboard-only transfer cost can be measured precisely.
- For Phase 4 Math Academy, define age-banded, sequenced objectives and success criteria first; then decide a single lesson/progress model that can coexist with existing Math Hero, Shape Explorer, Adventure Run, and Math Master records. Keep curriculum and question-engine implementation out of this phase.

No commit, push, merge, or deployment was performed.
