# Key Quest 2.0 — Phase 1 Audit

**Scope:** Read-only technical audit and implementation blueprint. No application code, assets, dependencies, configuration, or tests were changed for this audit. Earlier Key Quest upgrade edits were present before this audit and are listed under Git status.

## Executive summary

Key Quest is a small, lazy-loaded React game with a pure JavaScript typing engine. It is integrated with the arcade launcher, English/Bangla interface text, shared local game progress and XP, and a generated audio chime. Its current implementation already has three distinct practice modes, five Home Row levels, five playable sight-word levels, a selectable 3/5/10/15/30-minute speed challenge, prompt and timer feedback, accuracy/WPM/stars, lesson unlocks, and a results review of up to three frequently missed expected keys.

The central implementation is compact and should be evolved in place. The largest product gaps are adaptive difficulty, durable per-key/history analytics, richer keyboard technique instruction, and a dashboard that summarizes the learner’s broader progress. Game records remain local to the device; only XP is additionally queued to the signed-in account. The current audit run found two Key Quest unit tests that still assert the former single-prompt lesson behavior, so the suite is not a clean baseline for the present one-minute lessons. Several unrelated repository checks also fail and are recorded below.

## Repository map

| Area | File(s) | Responsibility |
|---|---|---|
| App and routes | `src/App.jsx`, `src/arcade-entry.jsx` | Application entry and arcade route mounting. |
| Game catalog | `src/games/registry.js`, `src/catalog/learningCatalog.js` | Key Quest metadata, thumbnail component, lazy loader, and Play & Learn listing. |
| Game page shell | `src/arcade/GamePage.jsx`, `src/arcade/gameLoader.jsx`, `src/arcade/GameFullscreen.jsx`, `src/arcade/game-shell.css` | Session shell, lazy loading/error boundary, shared header, immersive frame and fullscreen behavior. The game owns its own visible controls. |
| Game screen | `src/games/key-quest/index.jsx` | Mode/lesson selection, keyboard listener and focus, timer, feedback, result UI, progress save calls. |
| Rules | `src/games/key-quest/engine.js` | Prompt generation, input validation, round state, completion, star/accuracy/WPM calculations and finger mapping. No React dependency. |
| Curriculum | `src/games/key-quest/content.js` | Home-row pools, word pools, and speed sentences. |
| Localization | `src/games/key-quest/text.js` | English and Bangla UI strings and lesson names. Prompts themselves are English. |
| Game styling and tile art | `src/games/key-quest/key-quest.css`, `src/games/key-quest/Art.jsx`, `src/games/key-quest/art.css` | Responsive screen styles and lightweight CSS/HTML arcade artwork. No game-specific raster asset is used. |
| Game tests | `src/games/key-quest/engine.test.js` | Node tests for input, scoring, prompt content, timing, unlocking, and finger mapping. No rendered-component interaction tests. |
| Shared progress/XP | `src/hooks/useGameProgress.js`, `src/lib/xp.js`, `src/lib/levels.js` | Per-player browser storage, shared XP, cloud award queue, and shared learner-level math. |
| Sound and telemetry | `src/shared/hooks/useGameChime.js`, `src/session/roundEvents.js`, `src/analytics/*` | Synthesized game sounds and shared game-session/completion reporting. |

Dependency path: the registry lazy-loads `key-quest/index.jsx`; the screen calls pure functions from `engine.js`, reads lesson data from `content.js`, and strings from `text.js`. At round end it calls `useGameProgress(playerId).saveGameResult('key-quest', ...)`. The hook persists the game record and aggregate XP, then delegates signed-in XP to `src/lib/xp.js`. No new state library or dependency is used by Key Quest.

## Verified feature audit

| Feature | Status | Evidence | Recommendation |
|---|---|---|---|
| Typing engine | Partial | `engine.js`: character comparison is case-insensitive; wrong keys increment mistakes without advancing; correct keys advance and increase streak; prompt generation uses lesson pools. | Preserve the pure engine; add explicit edge-case coverage before expanding scoring. |
| Accuracy and WPM | Verified | `roundStats()` uses correct typed characters divided by typed-plus-mistakes; WPM is typed characters / 5 per elapsed minute. | Keep the shared definitions authoritative; display the WPM convention in help. |
| Per-key feedback | Partial | Current target is highlighted; a wrong key tints the next target and shows generic localized feedback. Results show up to three most-missed expected keys. | Improve in-round key-specific explanation and validate the review on screen readers. Historical key accuracy is not stored. |
| Streaks | Verified | Consecutive correct characters increase `round.streak`; mistakes reset it; UI has 10/25-key milestone messages. | Decide whether streak is a session metric only or should be persisted as a daily practice streak. |
| Timer and completion | Partial | React interval updates every 250 ms and finishes at the computed deadline. Home/word sessions run 60 seconds; the Speed UI selects 3/5/10/15/30 minutes. Engine default for speed remains 60 seconds when callers omit a duration. | Keep duration explicit at the engine boundary and add selected-duration tests; consider whether the product brief’s 1-minute option is also wanted. |
| Restart/reset | Partial | Retry calls `start()` for a fresh round; Switch returns to the chooser and clears the active round. There is no pause/resume or confirmation before discarding a live round. | Add a pause only if long speed sessions need it; otherwise clearly signal that switching ends the attempt. |
| Keyboard event/focus | Partial | Active round attaches a window `keydown` listener, ignores modifiers/composition and unrelated form controls, prevents default for accepted one-character input, and focuses a controlled input on start. Paste is blocked. | Add browser/mobile interaction coverage, especially virtual keyboards, composition/IME, tab visibility and keyboard-only navigation. |
| Finger guidance | Partial | `fingerFor()` maps letters and a few punctuation keys to named fingers; the next target and finger are localized. | Validate the mapping against the intended keyboard layout; the displayed keyboard omits number row and several punctuation keys. |
| Home Row & Keys | Partial | Five real levels: ASDF, JKL;, full home row, short pairs, and simple words. Prompts are generated from the level’s permitted pool. | Add isolated single-key drills, deliberate finger placement practice, and a gradual upper-row/number/punctuation curriculum. |
| Sight Words & Spelling | Verified | Five playable levels have distinct English word pools; each prompt samples five unique words from its level pool; levels unlock after at least two stars on the previous lesson. | Consider longer sentence/paragraph exercises as separate content types with reviewed difficulty. |
| Speed & Accuracy | Partial | A pool of English sentences cycles in timed mode; immediately previous sentence is excluded. The chooser exposes 3, 5, 10, 15 and 30 minutes; live WPM/accuracy, timer, results and a best-WPM field are implemented. | Difficulty is static; add measured scaling only after defining safe, age-appropriate bounds. Store personal best by duration if comparisons should be duration-specific. |
| Localization | Partial | All main controls, results, lesson names and finger labels have English/Bangla entries. | Interface is bilingual, but prompts, keyboard labels and expected input are English. Confirm that this is intended for a Bangla UI. |
| Sound | Verified | `useGameChime()` synthesizes correct/wrong/complete tones with Web Audio; shared mute preference controls it. No downloaded sound asset is needed. | Consider reducing per-keystroke sound fatigue during long challenges and respect audio-context restrictions gracefully. |
| XP and stars | Verified | Stars: 3 at ≥95% accuracy, 2 at ≥80%, otherwise 1 for non-empty rounds; XP is typed characters plus 5 per star. `useGameProgress` receives one round-end award. | Preserve shared XP; set product limits before introducing 30-minute sessions with high character-derived rewards. |
| Lesson unlocks | Verified | Best stars persist per `mode-level`; next lesson opens at ≥2 stars on the preceding lesson. | Keep the existing record shape or provide a migration if its meaning changes. |
| Personal best | Partial | One `bestWpm` record is updated for Speed & Accuracy when a higher WPM is reached. | Consider recording duration and date alongside WPM; decide whether 3-minute and 30-minute records should be separated. |
| Progress persistence | Partial | `useGameProgress` stores normalized per-player data in localStorage and broadcasts same-tab updates. Signed-in XP is also queued to the server; Key Quest lesson records themselves are not synced. | Reuse the hook; do not add a parallel XP or game-record store without a migration/sync design. |
| Achievements | Partial | Shared badges/achievement UI exists; a general `typing-wizard` badge is present in `src/data/badgesConfig.js`. Key Quest itself does not call an achievement hook or define a Key Quest-specific badge. | Extend shared badge requirements only after choosing measurable criteria and confirming award ownership. |
| Mobile/accessibility | Partial | Container query stacks mode cards and stats; focus-visible outlines, labeled controls/progress bars, reduced-motion handling, and localized labels are present. | Perform device and assistive-tech review. The visual keyboard is intentionally hidden from AT; confirm the target/finger text is sufficient. |

### Typing and mode details

- **Home Row:** `LEVELS.home` defines the five lessons above. The full home-row lesson is present and playable. Earlier levels use only previously introduced keys. The generated prompts are short and repeat until the 60-second practice timer ends. “Individual key exercises” are not a distinct exercise type; keys appear in generated groups.
- **Sight Words:** `LEVELS.words` has five pools ranging from 3-letter words to longer vocabulary. `sample()` avoids duplicate words within a prompt, but the next prompt can repeat a prior prompt or word sequence. Progression is real: each level has a locked/unlocked state and stored best stars.
- **Speed:** `SENTENCES` contains 16 English sentences. `buildPrompt()` avoids only the immediately previous sentence; longer-cycle repeats are possible. No performance-based difficulty adjustment exists. `bestWpm` is a single record across all selected durations.
- **Keyboard:** the visual guide draws QWERTY letter rows and Space, with a target-key highlight. It does not render numeric keys or all punctuation shown in prompts (including comma/period used in finger mappings). It is a guide, not a clickable keyboard.
- **Results and metrics:** partial words are excluded from the words-typed count; the speed prompt’s banked words are accumulated. `missedKeys` stores only the current round’s in-memory counts and exposes the top three at results; those counts are not included in saved progress.
- **Timer behavior:** the screen owns the interval; the engine also checks the deadline on input. Hiding the tab does not pause the session, so a long challenge continues to consume time in the background.

## Shared progression assessment

`useGameProgress(playerId)` namespaces a localStorage key by player ID. It normalizes the top-level game record map so malformed game data does not poison other games, and dispatches a custom event so mounted hook instances for the same player stay synchronized. Refresh persistence is verified in implementation. Guest data is local to that browser/device.

The hook adds each `saveGameResult()` award to shared `gamification.totalXp` and invokes `awardXp()` for signed-in players. The XP module batches awards, queues them in localStorage, sends idempotent event IDs to the Supabase `award_xp()` RPC, retries failures, and flushes on visibility/pagehide/online. Shared levels are computed by `src/lib/levels.js` and are based on total XP. Key Quest records are isolated under `games['key-quest']`, but they are not account-synced by this hook. The repository test run also reports that Supabase environment keys are absent in this environment; local games still run, while sign-in/cloud XP are unavailable here.

There is no separate XP system to create. Badges, practice streaks and milestones should be added using the existing shared badge/achievement pipeline and/or fields under the Key Quest game record. Skill-specific history requires a deliberate schema and retention plan; adding it to the existing game record is safer than duplicating shared progression. Achievements need criteria that can be derived reliably from saved session summaries (or an explicit migration for richer events).

## UI/UX assessment

The current selection screen uses a centered white panel, teal/mint selected states, navy text, lesson stars/locks, a duration picker for Speed, and a quest-goal card. The active round groups live stats, per-prompt progress, remaining-time bar, prompt, next-key/finger guide, input and visual keyboard. Results show stars, accuracy, WPM, word count, XP, missed-key review and next/retry/navigation actions. The style is consistent with the requested rounded teal/mint/yellow direction and uses lightweight CSS rather than 3D.

The interface currently behaves as a **mode/lesson chooser**, not a learner dashboard. It does not show total XP, global learner level, daily goal/streak, completed-lesson summary, WPM history or practice time. Lesson stars communicate best score, but there is no separate “continue learning” recommendation. The mode cards and lesson cards can make a long selection page; current container-query behavior stacks them on small containers, but no visual browser/device check was part of this audit. Navigation back to the Play & Learn catalogue appears on the result screen; the shared arcade bar supplies the global back action.

Recommended future hierarchy: (1) compact Key Quest welcome/progress summary, (2) a clear Continue Learning card tied to saved lesson records, (3) three mode cards, (4) lesson map inside the selected learning mode, and (5) a compact in-round HUD with one primary prompt. Do not add a standalone dashboard until the app’s shared XP/level and game-record scope are decided. Keep the current game shell, route and fullscreen integration.

## Proposed feature feasibility

| Feature | Existing implementation | Missing work / likely files | Complexity and risk |
|---|---|---|---|
| Home Dashboard | Mode chooser, local lesson stars, shared XP API available. | `index.jsx`, `key-quest.css`, `text.js`; possibly a small presentational component. `useGameProgress` returns total XP. | Medium. Avoid presenting local game records as cloud-synced. Daily goal/streak needs a date/time-zone policy. |
| Home Row Academy | Five levels and finger mapping. | `content.js`, `engine.js`, `index.jsx`, text and tests; keyboard visuals in CSS/component. | Medium. Curriculum progression and finger assignments need typing pedagogy review. |
| Word Adventure | Five word pools and random prompts. | `content.js`, engine content kinds, text; pronunciation requires a browser speech strategy and controls. | Medium. Repetition avoidance and difficulty need deterministic testable rules. |
| Speed Challenge | 3/5/10/15/30-minute picker, live WPM/accuracy, single personal best. | `index.jsx`, engine and tests, text/styles. Add 1 minute only if product owner confirms; add adaptive difficulty and per-duration records. | Medium/high. Long sessions create reward inflation and require background/pause policy. |
| Achievements | Shared badges, badge engine/config and toast UI; generic typing badge exists. | `src/data/badgesConfig.js`, shared badge requirements, possibly Key Quest completion reporting. | Medium. Avoid duplicate awards and criteria that depend on non-persisted key history. |
| My Progress | Local `plays`, `bestStars`, `lessons`, `bestWpm`, aggregate XP. | Extend Key Quest record via game screen/hook; possibly new small chart view and content strings. | Medium/high. No session history currently; must define storage growth, migration and sync behavior. |

## Architecture recommendations

Keep `engine.js` pure and keep the registry/launcher contract unchanged. Continue using `content.js` for reviewed curriculum data, `text.js` for both languages, and the current `index.jsx` as the integration/composition layer. Extract only high-value UI pieces if they gain independent state or clear reuse: `TypingKeyboard`, `FingerGuide`, and `ResultsScreen` are plausible; `TypingInput`/`GameHUD` are not necessary until interaction tests or layout complexity justify them. A future `LessonMap` or dashboard summary can be added within the existing game folder without moving the game.

Add an explicit, versioned session summary only if analytics/history need it; continue storing it under `games['key-quest']` with normalization handled by the shared hook. Do not introduce a second XP store, route, fullscreen system, sound library, or 3D dependency. For adaptive difficulty, add a pure `difficultyForPerformance()` helper with caps and deterministic tests rather than embedding thresholds in JSX.

## Testing baseline

Checks requested by the Phase 1 brief were run without edits to application files:

| Check | Result |
|---|---|
| Key Quest tests | 5 of 7 reported passing; 2 failed because tests still expect the old behavior: `completion computes rewards once and counts only complete words` types at the exact 60-second deadline, and `lessons unlock after two stars and only speed records a personal best` expects a lesson to end after one prompt. The current implementation gives Home/Words sessions a 60-second duration. |
| Full `npm test` | Exit code 1: 677 tests, 671 passed, 5 failed, 1 todo. The remaining three failures are `the parser reads maths notation correctly` (`src/games/math-master/curriculum/curriculum.test.js`), the missing `src/assets/bird_orange.glb` assertion (`src/games/world-explorer/rendering/rainforestBird.test.js`), and a protected-file manifest mismatch for `public/sitemap.xml` (`src/learning/tests/untouched.test.js`). `src/learning/tests/xpRules.test.js` reports one TODO awaiting the corrected Phase 2 proposal (U1–U7), not a failure. Other long-running simulation tests emitted passing results. No failures were fixed in this phase. |
| `npm run lint` | Exit code 0. Oxlint emitted warnings in unrelated HTML Architect and `voxelcraft-studio` files (including escapes, Fast Refresh exports, mutation/ref rules and state-in-effect), plus an unused parameter warning in Neon Velocity. No Key Quest warning appeared in the captured output. |
| Production build | Passed (`vite build`, 3,175 modules transformed). Output was directed to a temporary directory outside the repo. |

Key Quest unit coverage includes wrong/correct input, streak and accuracy, score/reward calculation, randomized permitted home-row prompts, timed prompt cycling, lesson unlocking, deadline behavior, and finger mapping. It does not cover React rendering, event/focus behavior, keyboard navigation, mobile/IME behavior, translation completeness, localStorage integration, cloud XP calls, long-duration selection, or adaptive difficulty. The two failing tests need updating only in a later approved implementation phase; they were not changed here.

## Prioritized development roadmap

Implementation order preserves the existing engine, save shape and launcher. Each phase requires a review/approval gate before the next phase.

### Phase 1 — Read-only audit and blueprint (this phase)

- **Objective/files:** inspect only; create this report at `docs/key-quest-2.0/PHASE-1-AUDIT.md`.
- **Acceptance:** evidence-based inventory, behavior/status matrix, test baseline, risks, roadmap, product decisions; no application changes.
- **Checks:** tests, lint and build recorded; final Git status recorded in response.

### Phase 2 — UI/UX dashboard and responsive selection

- **Objective/files:** improve navigation and progress summary in `src/games/key-quest/index.jsx`, `key-quest.css`, `text.js`; keep `GamePage` and registry integration.
- **Dependencies/risks:** product decision on whether global XP and local lesson progress may be combined on one dashboard; avoid implying cross-device sync for local records.
- **Acceptance:** accessible continue action, clear selected/locked/completed states, English/Bangla copy, responsive layout verified at desktop and narrow/mobile widths; no regression to fullscreen/arcade navigation.
- **Tests:** component or browser checks for selection, language, navigation, keyboard focus and responsive overflow; keep existing engine tests passing.

### Phase 3 — Home Row Academy

- **Objective/files:** expand curriculum and visual/finger guidance in `content.js`, `engine.js`, `index.jsx`, `text.js`, `key-quest.css` and `engine.test.js`.
- **Dependencies/risks:** confirm supported physical keyboard layouts and teaching sequence; existing five levels and saved lesson keys must remain readable.
- **Acceptance:** verified single-key practice, ASDF/JKL; and full home-row practice, understandable finger guide, progressive new-key introduction, stars/unlocks retained.
- **Tests:** pool/key constraints per level, correct finger mappings, timing, accuracy/stars, migration/legacy saved records.

### Phase 4 — Word Adventure and lesson progression

- **Objective/files:** extend content types and progression in `content.js`, `engine.js`, `index.jsx`, `text.js`, `engine.test.js`.
- **Dependencies/risks:** word list age/reading-level review; define when a prompt repeats; pronunciation is optional and should not add a dependency without need.
- **Acceptance:** all advertised lessons have reviewed playable content; varied word, sentence and optional paragraph exercises; level unlock rules remain clear and persisted.
- **Tests:** content validation, prompt repetition policy, word accounting, partial-word scoring, unlock/star behavior and both-language controls.

### Phase 5 — Speed Challenge and progressive difficulty

- **Objective/files:** duration/difficulty/results changes in `engine.js`, `index.jsx`, `text.js`, `key-quest.css`, `engine.test.js`.
- **Dependencies/risks:** decide if 1-minute challenge belongs alongside current 3/5/10/15/30-minute choices; decide pause/background behavior, per-duration record and XP limits. Static sentence content currently has no adaptive difficulty.
- **Acceptance:** clear duration selection, stable live WPM/accuracy/error count, bounded gradual difficulty, fair prompt generation, duration-aware personal best; long sessions remain responsive.
- **Tests:** each duration’s exact deadline, no prompt after expiry, monotonic capped difficulty, WPM/accuracy boundaries, XP maximum/queue splitting and tab visibility.

### Phase 6 — Achievements, shared XP and learning analytics

- **Objective/files:** integrate `src/data/badgesConfig.js` and shared badge systems; extend the Key Quest record through `index.jsx`/`useGameProgress` contract only if required.
- **Dependencies/risks:** define badge criteria, local-versus-cloud scope, retention and migration for session/key history; shared XP is the sole XP authority.
- **Acceptance:** idempotent achievements, stars and badges agree with one scoring definition; progress labels accurately distinguish local records from account XP.
- **Tests:** badge thresholds/replay idempotency, no double XP, guest/signed-in behavior, storage migration/corruption, analytics summary calculations.

### Phase 7 — Testing, accessibility, performance and polish

- **Objective/files:** focused fixes across Key Quest tests and styles/components; avoid unnecessary abstractions or dependencies.
- **Dependencies/risks:** browser/device and screen-reader availability; ensure motion/audio settings are respected.
- **Acceptance:** full test/lint/build baseline clean or remaining failures documented; keyboard-only and screen-reader flow usable; narrow/mobile layouts reviewed; long sessions do not leak timers/audio or freeze.
- **Tests:** full unit suite, component/browser interaction, accessibility smoke check, 60-second and 30-minute simulated sessions, performance/profile check.

## Product-owner decisions

1. Should Speed & Accuracy add the brief’s **1-minute** option, or keep the requested/current 3, 5, 10, 15 and 30-minute set?
2. Should game records and learner analytics remain device-local, or should per-game progress sync to signed-in accounts?
3. Should English prompts remain the only typing curriculum while UI can be Bangla, or is a Bengali keyboard/content mode in scope?
4. What should count as a daily streak and daily goal (local date/time zone, minimum practice duration, and missed-day behavior)?
5. Should Speed personal bests be separated by duration? What cap, if any, should apply to XP from long rounds?
6. Is a pause/background timer policy desired for long challenges?
7. Which age/reading-level source should govern word lists, sentences and paragraphs?

## Final safety check and repository status

No application file was edited, created, deleted, renamed, moved, reformatted, or committed during this Phase 1 audit. Tests and lint are read-only; the build output was placed in the system temporary directory. No dependencies were changed, and nothing was pushed. The audit document is the only new repository file.

Git status from the repository root at audit time: branch `main`, tracking `origin/main`, with five modified files already present from earlier Key Quest upgrade work: `my-react-app/src/games/key-quest/content.js`, `engine.js`, `index.jsx`, `key-quest.css`, and `text.js`. No other modified paths were reported. Those changes were left intact. The audit phase stops here; Phase 2 requires explicit project-owner approval.
