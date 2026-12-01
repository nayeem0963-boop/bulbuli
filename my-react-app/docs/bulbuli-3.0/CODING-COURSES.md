# Coding section: CSS and JavaScript courses

Baseline: the Pro Coder HTML course. Content and wiring only: the quiz engine, scoring, timer and results page are unchanged.

## What was added

| Course | Id | Questions | Levels | Page |
|---|---|---:|---|---|
| HTML (existing) | `html` | 70 | 10 | `/quiz/?course=html` |
| CSS | `css` | 36 | CSS Basics, Selectors, Colours & Text, The Box Model, Layout, Responsive & Practical CSS | `/quiz/?course=css` |
| JavaScript | `javascript` | 36 | First Steps, Values & Operators, Control Flow, Functions, Arrays & Objects, JavaScript in the Browser | `/quiz/?course=javascript` |

Every question has four options, a hint and a mini-lesson, in the same format as the HTML course (`src/courses/README.md`). Correct answers are spread evenly (9 of each letter in each new course). The results page names the next step: HTML points to CSS, CSS to JavaScript, and JavaScript ends the Pro Coder path.

## Where it appears

The coding card on the home page and the Coding page is still one card, **Pro Coder**. It now opens the mode picker with HTML, CSS and JavaScript buttons, and its text counts the questions and levels across all three courses.

`src/catalog/learningCatalog.js` is a protected shared file (its hash is checked by `untouched.test.js`), so it is not edited. `src/courses/courseModes.js` instead builds the picker's modes from `COURSE_CATALOG` (`src/courses/catalog.js`), which `CatalogTile.jsx` and the picker's route in `ArcadeHome.jsx` apply to course cards. Adding a course to `catalog.js` adds its button.

`ModePicker.jsx` now also renders a mode that has an `href` (a course page, opened with a full page load) next to game modes.

## Validation

- 803 tests pass (new: curriculum, id format, answer spread and escaping checks for both courses, and the picker modes). `validateCourse` reports no problems for any course. Lint and the production build pass; the bundle-file list is unchanged.
- Chromium: all three courses open, list their levels, play to the results page with a badge, level bars and the right next-step line, with no page errors. The Pro Coder picker lists HTML, CSS and JavaScript with the right links.
- Quiz page size: `quiz-*.js` grew from 110.7 KB (33.1 KB gzip) to 151.9 KB (45.0 KB gzip), because the three courses ship in one file. It loads only on `/quiz/` pages. Loading each course on demand would recover about 12 KB gzip for a learner who opens only one.

## Not done

- The quiz page's static `<title>` and meta description still describe the HTML course (the engine sets the title per course at runtime).
- A content review by a teacher or developer; the questions were written and checked for consistency, not externally reviewed.
- The mode badge on the card says "3 modes" (shared wording).
