# Pro Coder 2.0 — Phase 1 audit

## Baseline and preservation

- The isolated `pro-coder-2-preview` branch was created from the fetched
  `origin/bulbuli-3-foundation` tip (`293b0f3`). The existing `main` checkout and
  the separate, older `bulbuli-3-foundation` worktree were left intact.
- The repository also has a pre-existing untracked `.phase3-worktree/` directory.
  It is unrelated to this task and must remain untouched.
- The established implementation is a standalone Vite-served page at `/quiz/`;
  this upgrade will extend it rather than create a second application.

## Existing implementation

| Area | Current implementation |
|---|---|
| Routes and entry points | `quiz/index.html` is the quiz page; `quiz/engine.js` reads `?course=<id>`. `vite.config.js` serves `/quiz/` directly and includes it as a build entry. The React app redirects `/quiz` to that page. |
| Course registry and catalog | `src/courses/index.js` registers course modules; `src/courses/catalog.js` provides lightweight home-card metadata; `src/courses/courseModes.js` derives Pro Coder's course picker. |
| Git curriculum | `src/courses/git/index.js` assembles six levels and 36 questions from `src/courses/git/questions/`. Each item has four options, a correct index, hint, and lesson. |
| Quiz engine | `quiz/engine.js` renders the overview, questions, lesson drawer, score, timer, and results using the course data. `src/courses/validate.js` validates course shape and ordering. |
| Timer and shortcuts | A 30-second per-question clock counts active visible time only; opening the lesson drawer or hiding the tab pauses it. Keyboard support: A–D or 1–4 answers, H opens the lesson, F toggles fullscreen, Escape closes the drawer, and Enter starts/continues. |
| Hint and mini-lesson | Every current question has a hint and HTML lesson. The lesson drawer pauses the timer and resumes it when closed. |
| Themes and layout | The standalone page owns dark/light theme tokens and saves its theme in `bulbuli.pro-coder.theme`. It has responsive layouts, visible focus styling, and a Fullscreen API button when supported. |
| Progress and XP | Quiz score, answers, and per-level bars exist for the current run only; course mastery is not persisted. `useGameProgress` stores game progress and XP separately. The course does not award XP, and no XP policy or Supabase schema change is needed for this work. |
| Bulbuli catalog and auth | Pro Coder is a course entry in `src/catalog/learningCatalog.js`; its course modes come from the separate Pro Coder catalog. The quiz page is public and does not require the React app's authenticated dashboard. |
| Tests | `src/courses/courses.test.js` checks registered course validity, level counts, ids, answer spread, catalog wiring, and HTML safety. The repository uses `node --test` via `npm test`, `oxlint` via `npm run lint`, and Vite via `npm run build`. |

## Proposed implementation structure

1. Keep the existing quiz page, registry, and course picker. Expand the Git course
   with levels 7–24 and keep the original six levels and all 36 question ids/data.
2. Extend the existing overview into the course roadmap. Keep it keyboard accessible,
   responsive, and within the current Pro Coder visual system.
3. Add focused tests for the 279-question curriculum and roadmap/catalog counts.
4. After the first visual review, add practice modes as explicit modules with
   validated command matching; then implement the deterministic terminal state and
   command handlers in isolated, testable JavaScript modules.
5. Add troubleshooting and resettable missions on top of that simulator, then add
   learning mastery in a versioned browser-local store. Keep game XP, authentication,
   Supabase contracts, and private user data out of course content.

## Phase 1–2 checkpoint and validation

The audit and proposed structure are complete. The original 36 Git questions remain
in levels 1–6; levels 7–24 add 243 questions for 279 total. The overview now presents
all 24 levels in four curriculum groups. No XP policy, auth contract, Supabase schema,
or real repository is touched.

- `npm.cmd test`: 807 passed, 0 failed, 1 pre-existing TODO; the TODO is the unrelated
  XP-rules test awaiting its corrected proposal.
- `npm.cmd run lint`: passed. Existing diagnostics are in unrelated VoxelCraft files;
  no diagnostics were reported for the changed curriculum or quiz files.
- `npm.cmd run build`: passed.
- Browser check: `/quiz/?course=git` renders all 24 levels in four groups; starting
  level 24 opens question 262 of 279. Level 7 opens its hint by keyboard and pauses
  the timer; Escape resumes the quiz. The original HTML course still shows 70
  questions and its generic roadmap.
- Responsive/theme check: at a 375 CSS-pixel viewport, the page has no horizontal
  overflow; dark and light theme switching works.
- Bundle comparison: the quiz JavaScript is 327.87 KB (97.43 KB gzip), versus the
  previous six-course checkpoint at 207.3 KB (60.6 KB gzip): +120.57 KB raw and
  +36.83 KB gzip. This is the quiz-page bundle, not the home-page entry. Content
  splitting is a future performance decision; keep this checkpoint scoped for review.

## Phase 3–4 checkpoint: practice modes and terminal simulator

The owner passed both the expanded-course and terminal-simulator visual reviews
before this work continued.
This checkpoint adds functional Knowledge Quiz timing, Command Practice, and the
simulated Git Terminal. Error Repair, Workflow Challenge, Developer Missions, and
personalized saved mastery remain for later milestones.

- Knowledge Quiz now defaults to untimed Learning Mode; the optional Challenge Mode
  retains the 30-second question timer, including its existing lesson-drawer and
  hidden-tab pause behavior.
- Command Practice has 12 prompts. It checks full commands against explicit accepted
  forms, permits only listed equivalents, and explains why each command works, its
  prerequisites, consequences, and risk. Learning is untimed; Challenge mode is timed.
- The terminal uses deterministic in-memory state for the working tree, index,
  commit history, local and remote branches, tracking, conflicts, stashes, ignored
  files, and simulated directories. Resettable starter, remote-preview, and
  merge-conflict scenarios are included.
- Only the documented command allowlist and the clearly labeled conflict-resolution
  helper can affect simulator state. Shell operators, arbitrary commands, real
  filesystem access, and real network operations are not used; every terminal output
  line is labeled simulated. Force-push is blocked.
- Focused simulator and matcher coverage: 19 tests. Full `npm.cmd test`: 826 passed,
  0 failed, 1 pre-existing TODO in the unrelated XP-rules proposal test.
- `npm.cmd run lint` and `npm.cmd run build` pass. Existing lint warnings are outside
  the changed practice, simulator, and quiz files.
- `docs/qa/dist-baseline.txt` records the intentional lazy practice chunk and Vite's
  preload helper; the production-inventory test passes.
- Browser checks cover untimed and timed quizzes, correct command recall, command
  Challenge timing, simulated status output, remote-preview tracking, merge
  conflict resolution, blocked arbitrary commands, and no horizontal overflow at
  a 375 CSS-pixel viewport.
- The quiz entry is 329.34 KB raw / 97.87 KB gzip, +1.47 KB raw / +0.44 KB gzip
  compared with the Phase 1–2 quiz entry. Practice code is deferred to a separate
  38.26 KB / 11.52 KB gzip chunk and loads only when a practice mode is opened.

The terminal-simulator checkpoint was approved. At that checkpoint, troubleshooting,
workflow challenges, missions, personalized mastery, and full-release validation
were still unimplemented.

## Phase 7 checkpoint: personalized learning and command handbook

The Git course now includes a personalized dashboard and browser-local mastery store.
No account, private project, XP, authentication, Supabase, or database data is read or
changed by this feature.

- Mastery uses a versioned `localStorage` record. It tracks individual question and
  topic attempts, hint use, resume position, daily-practice date, and command and
  command-skill attempts. Invalid or unsupported saved records are left unchanged;
  storage errors are surfaced to the learner.
- **Continue Learning** resumes at the saved course question. **Daily Practice**
  selects five questions, prioritizing missed questions and weak topics before
  continuing from the saved course position. **My Mistakes** reviews up to ten
  previously missed questions. Selection keeps the original whole-course numbering,
  even when a run contains a non-contiguous subset.
- The dashboard shows practiced-question count, weakest quiz topics, per-command
  accuracy, and direct links to Command Mastery, Terminal Lab, Developer Missions,
  the handbook, and the course roadmap. Command Mastery orders exact-match prompts
  from weakest to strongest.
- The searchable handbook has 36 entries. Each explains the command, shell/platform,
  classification, prerequisites, consequence, and safety note. Git Bash, PowerShell,
  and platform-independent Git forms are identified separately. Potentially
  destructive examples are clearly marked with backup guidance and safer alternatives.
  Handbook data loads as a separate deferred chunk.
- Focused mastery, handbook, and practice-data tests pass. Full sequential `node --test
  --test-concurrency=1 "src/**/*.test.js"`: 835 passed, 0 failed, 1 pre-existing TODO
  in the unrelated XP-rules proposal test. The default parallel test run exhausted
  available memory while the production build and lint were running concurrently;
  serial execution completed successfully.
- `npm.cmd run lint` passes with the repository's existing warnings in unrelated
  VoxelCraft and HTML Architect files; linting all changed JavaScript files directly
  is clean. `npm.cmd run build` passes.
- The production inventory test passes with the new
  `./assets/handbook-[hash].js` entry in `docs/qa/dist-baseline.txt`.
- Browser checks verified local persistence across reload, resuming at question 2,
  question and command accuracy updates, mistake review, daily review numbering,
  weakest-command ordering, handbook search and destructive-category filtering,
  theme switching, and no horizontal overflow at a 360 CSS-pixel viewport.
- The Git quiz entry is 344.35 KB raw / 102.40 KB gzip, an increase of 14.85 KB raw /
  4.42 KB gzip from the Phase 5–6 checkpoint. The deferred handbook chunk is
  16.58 KB raw / 4.59 KB gzip. Existing troubleshooting, workflow, and mission chunks
  remain deferred.

The Pro Coder 2.0 implementation is ready for final owner visual acceptance. No
production merge or deployment was performed.

## Phase 5–6 checkpoint: troubleshooting, workflows, and missions

This checkpoint completes the three remaining interactive practice modes. Every
exercise is fictional, browser-local, resettable, and independent of real commands,
projects, XP, authentication, and Supabase.

- **Error Repair:** 13 cases cover shell PATH mismatch, remote branches, missing npm
  dependencies, Windows EPERM, EADDRINUSE, existing Vite processes, unresolved
  conflicts, leftover markers, ahead branches, large-file history, wrong deployment
  branches, dirty branch switches, and unverified AI-agent publication. Each case
  presents confirmed facts separately from possible causes, then requires a diagnosis
  checkpoint before its corrective-action checkpoint.
- **Workflow Challenge:** six ordered, four-checkpoint workflows cover preview-branch
  testing, AI code review, merge resolution, release preparation, local server
  recovery, and history-preserving migration.
- **Developer Missions:** eight fictional repositories cover all requested missions,
  with initial branch/worktree/remote/file state, objective, resettable checkpoints,
  per-checkpoint hints and state transitions, success criteria, and a completion
  summary.
- Learning Mode remains untimed by default. Optional Challenge Mode allows 60 seconds
  per checkpoint; its timer pauses while the page is hidden. Leaving a timed exercise
  clears its timer. Correct and incorrect answers receive explanatory feedback.
- Troubleshooting/workflow/mission data loads only when its mode is selected. The
  production-inventory baseline includes these three intentional deferred chunks.
- `npm.cmd test`: 829 passed, 0 failed, and 1 pre-existing TODO in the unrelated
  XP-rules proposal test. The production-inventory test passes.
- `npm.cmd run lint` and `npm.cmd run build` pass. Full-project lint continues to
  report existing warnings in unrelated VoxelCraft files; no warnings are reported
  for the changed practice modules.
- Browser checks verified all 13/6/8 catalog counts; diagnosis-first retry behavior;
  timed-answer locking; workflow and mission checkpoint progression; mission reset;
  lazy loading; zero page errors; and no horizontal overflow at a 375 CSS-pixel
  viewport.
- The quiz entry is 329.50 KB raw / 97.98 KB gzip, an increase of 0.16 KB raw /
  0.11 KB gzip from the prior checkpoint. The general practice chunk is 48.55 KB /
  14.02 KB gzip; selected-mode data remains deferred: troubleshooting 31.53 KB /
  9.81 KB, workflows 21.22 KB / 6.77 KB, and missions 28.19 KB / 8.78 KB.

Pause here for human visual review of Error Repair, Workflow Challenge, and Developer
Missions. Personalized mastery, the command handbook/search dashboard, full-release
validation, and the final release review remain.
