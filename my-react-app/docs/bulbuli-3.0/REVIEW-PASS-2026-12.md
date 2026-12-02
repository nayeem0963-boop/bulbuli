# Review pass: whole-site checks (Dec 2026)

Branch `quiz-per-course-loading` (PR #5, draft). A broad check of everything touched on this branch, run against a production build.

## What was checked
- **Smoke test:** all 12 live games, the home page in every mode, the share page, the coding courses, the sign-in page and the dashboard,
  on a desktop window and a 390 px phone: no page errors and no sideways scrolling. (Four folders under `src/games` — shape-hunt,
  shape-sorting, discovery-labs and world-explorer — are not in the game registry, so their addresses correctly show "We couldn't find that game".)
- **XP audit:** every `saveGameResult` call was read. Only RoboForge let a player build their own trivial win (fixed earlier). The others
  pay per finished round from their own levels, which is the arcade's normal model.
- **Accessibility scan (axe, WCAG 2 A/AA + best practice)** on RoboForge, HTML Architect, Robo Studio, Shape Explorer, Bouncy Hop and
  the home page.

## Fixed
- **Robo Studio** (critical): the arena and pixel grids used `grid`/`gridcell` roles without rows, and put `aria-pressed` on cells. They are
  now plain groups; the arena's wall, star, gem, start and Bibo squares are labelled images, empty squares are hidden from screen readers.
- **HTML Architect:** star ratings had a label but no role (now `role="img"`); the Check Code button, hint links, goal chips and code
  comments were below the 4.5:1 text contrast (colours darkened or lightened to 5.3:1 or better); a nested `<main>` is now a `<div>`.
- **Shape Explorer:** a second `<main>` inside the app's own is now a `<div>`.
- **Bouncy Hop:** the green "On" labels on the switches are darker (white on #1f7a50, 5.3:1).
- Result: the scan reports no violations on all of the pages above.

## Noted, not changed
- New guests get a one-time starter balance of **1411 XP** (`ArcadeHome.jsx`, "the requested starter balance"). It was already there; it
  starts every new guest at a high level, so it is worth a decision whether that is still wanted.
- The browser-tab icon (`public/favicon.svg`) is a protected file and still shows the old bird.

## Round 2: dark-mode and contrast sweep
Scanned 24 pages in dark mode (home modes, the four subject pages, Brain Challenge, HTML Architect and every game, the coding course
and the share page) for text colour contrast (WCAG AA, 4.5:1). Fixed:
- **Subject-page tiles:** the "level" chip on tiles (light text on a tile-coloured chip) is darker in dark mode (Math, Coding, Creative Design).
- **Sky Typewriter tile (Typing page):** the flying word was light text on its white card; it is now dark in both themes.
- **Bouncy Hop:** the small labels on the mode buttons were pale text on the light buttons in dark mode, and the green "On" labels
  were dark text on green; both are readable now.
- **Key Quest:** the main orange button (white text, 4.24:1) is deeper orange (5.2:1) and the green "Quest" kicker is darker.
- **Pro Coder (quiz page):** the "Start the course" and "Next" buttons use a slightly deeper indigo (5.4:1).
Result: no contrast failures on any of the 24 pages. (The share page showed a changing result while its words fade in; after the
animation it is clean, so that was a false alarm from scanning mid-animation.)

## Round 3: size and release checks
**Bundle size, main vs this branch** (production builds, gzip):
- The app's main entry shrank, **165.9 kB to 157.6 kB**: everything this branch adds is in lazy chunks that load only when opened.
- The coding course page's shared script went from **59 kB to under 1 kB**; each course is its own file (HTML 26.5 kB, CSS 7.3, Web 6.4,
  JavaScript 6.3, Git 6.1, Python 6.0), so a learner downloads one course, not all six.
- New on demand: Brain Challenge 13.5 kB (+2 kB style), RoboForge +7 kB, Shape Explorer +3.5 kB, Bouncy Hop +2.4 kB, HTML Architect's 3D
  stage +2.3 kB.
- Total across all files is +49 kB gzip, nearly all of it the per-course files and new games that nobody downloads until they use them.

**Repo checks run:** `check:voxelcraft-levels` (all five levels ok), `lint` (no errors; the remaining warnings were already there) and
`content:report`.

**For the owner before merging to main:** `content:report` lists 151 content items, all awaiting science and Bangla review, with no named
reviewers and none approved. The report does not yet include what this branch added. The Bangla text for the new coding courses, Shape
Explorer, Adventure Run, HTML Architect, RoboForge, Robo Studio and Brain Challenge was written by the assistant and has not been read
by a native speaker.
