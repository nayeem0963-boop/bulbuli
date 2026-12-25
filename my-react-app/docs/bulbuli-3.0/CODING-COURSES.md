# Coding section: five more Pro Coder courses

Baseline: the Pro Coder HTML course. Content and wiring only: the quiz engine, scoring, timer and results page are unchanged.

## What was added

| Course | Id | Questions | Levels | Page |
|---|---|---:|---|---|
| HTML (existing) | `html` | 70 | 10 | `/quiz/?course=html` |
| CSS | `css` | 36 | CSS Basics, Selectors, Colours & Text, The Box Model, Layout, Responsive & Practical CSS | `/quiz/?course=css` |
| JavaScript | `javascript` | 36 | First Steps, Values & Operators, Control Flow, Functions, Arrays & Objects, JavaScript in the Browser | `/quiz/?course=javascript` |
| Python | `python` | 36 | First Steps, Numbers & Text, Decisions & Loops, Lists & Dictionaries, Functions, Practical Python | `/quiz/?course=python` |
| Git & GitHub | `git` | 279 | 24 levels from Version Control Basics through independent developer workflows | `/quiz/?course=git` |
| Web Basics | `web` | 36 | The Internet and the Web, Addresses, Requests & Responses, Staying Safe, How Websites Are Built, Smart Browsing | `/quiz/?course=web` |

Every question has four options, a hint and a mini-lesson, in the same format as the HTML course (`src/courses/README.md`). Correct answers are spread evenly (9 of each letter in each new course). The results page names the next step along the Pro Coder path: HTML, then CSS, JavaScript, Python, Git & GitHub and Web Basics, which ends the path.

## Where it appears

The coding card on the home page and the Coding page is still one card, **Pro Coder**. It opens the mode picker with one button per course (six now), and its text counts the questions and levels across all of them (493 questions in 58 levels). The Git course retains its original 36 questions and adds 243 questions across levels 7–24.

## Pro Coder 2.0 checkpoint

The Git course overview now presents its 24-level roadmap in four practical groups.
The course remains on the existing `/quiz/?course=git` page and keeps its original
question engine, timer, hint drawer, theme, fullscreen, and results flow. This
upgrade preserves the original 36 questions and adds the 243-question expansion,
six practice modes, the safe terminal simulator, diagnosis-first repair, workflow
challenges, resettable developer missions, and a personalized local-learning dashboard.
Saved mastery, review priorities, command practice progress, and the searchable command
handbook stay in browser storage; they do not change XP, authentication, or Supabase.
See the [implementation audit](../pro-coder-2.0/PHASE-1-AUDIT.md) for phase details,
validation, browser checks, and bundle measurements.

`src/catalog/learningCatalog.js` is a protected shared file (its hash is checked by `untouched.test.js`), so it is not edited. `src/courses/courseModes.js` instead builds the picker's modes from `COURSE_CATALOG` (`src/courses/catalog.js`), which `CatalogTile.jsx` and the picker's route in `ArcadeHome.jsx` apply to course cards. Adding a course to `catalog.js` adds its button.

`ModePicker.jsx` now also renders a mode that has an `href` (a course page, opened with a full page load) next to game modes.

## Validation at the original six-course checkpoint

- The original milestone reported 806 passing tests, curriculum/id/answer-spread/HTML checks, a passing lint and production build, and browser coverage of the six courses and picker.
- Chromium: all six courses open, list their levels, play to the results page with a badge, level bars and the right next-step line, with no page errors. The Pro Coder picker lists all six courses with the right links and scrolls to fit them.
- Quiz page size: with every course in one file, `quiz-*.js` was 207.3 KB (60.6 KB gzip). Each course now loads on its own (see below), so a visit downloads the small starter, the engine and the one course it plays.

## Loading each course on its own

`quiz/index.html` now loads `quiz/start.js`, a tiny starter. It reads `?course=<id>`, loads only that course through `src/courses/loader.js` (an unknown or missing id falls back to HTML), stores it in `quiz/currentCourse.js`, then loads `quiz/engine.js`, which reads the course from there. The engine itself is unchanged apart from where it gets its course. If the course cannot be loaded, the page shows a short message asking the visitor to check their connection and refresh.

`src/courses/index.js` keeps the full registry for the tests; `courses.test.js` checks that the loader knows exactly the same courses and returns the same data.

Per-visit JavaScript, gzip (shared files: starter 0.7 KB, engine 6.1 KB, share text 2.9 KB, preload helper 1.1 KB, about 10.8 KB):

| Visit | Before (one file) | After |
|---|---:|---:|
| HTML | 60.6 KB | about 38 KB |
| CSS | 60.6 KB | about 18 KB |
| JavaScript | 60.6 KB | about 17 KB |
| Python | 60.6 KB | about 17 KB |
| Git & GitHub | 60.6 KB | about 17 KB |
| Web Basics | 60.6 KB | about 17 KB |

For reference the HTML course alone, before CSS and the others were added, was 33.1 KB. A visit now makes three more requests (engine, course, preload helper). The production build adds 8 files and drops the modulepreload polyfill, so `docs/qa/dist-baseline.txt` is updated to match; no other part of the build changes. A first attempt used a top-level `await` in the engine and re-split the whole app's build, so it was reverted in favour of this starter.

## Original checkpoint follow-up

- A content review by a teacher or developer; the questions were written and checked for consistency, not externally reviewed. This matters most for the Python, Git (including the 2.0 curriculum) and Web Basics questions, which state many specific facts.
- The mode badge on the card says "3 modes" (shared wording).

The Pro Coder 2.0 Phase 1–2 audit, implementation scope, validation, browser checks, and
quiz-bundle measurement are recorded in [the checkpoint audit](../pro-coder-2.0/PHASE-1-AUDIT.md).
