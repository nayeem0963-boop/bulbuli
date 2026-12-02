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
