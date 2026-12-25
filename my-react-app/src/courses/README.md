# Pro Coder courses

Course data for the quiz page at `/quiz/` (`quiz/index.html` + `quiz/engine.js`).
The engine is generic: it plays whichever course `?course=<id>` names, and the HTML course
when there is no id.

```
src/courses/
  index.js         COURSES registry + getCourse(id)
  catalog.js       light summaries for the home-page tile (no question data)
  validate.js      validateCourse(course) → list of problems
  courses.test.js  `npm test` checks (ids, answers, counts, curriculum)
  html/
    index.js       course metadata, levels, badges; imports the questions
    questions/     one file per level: 01-fundamentals.js … 10-practical.js
```

## The HTML course (70 questions)

| Level | Name | Questions |
|------:|------|----------:|
| 1 | HTML Fundamentals | 8 |
| 2 | Text & Content | 8 |
| 3 | Links & Navigation | 6 |
| 4 | Images & Media | 6 |
| 5 | Lists & Tables | 7 |
| 6 | Forms & User Input | 10 |
| 7 | Semantic HTML | 8 |
| 8 | Metadata & Document Structure | 6 |
| 9 | Attributes & Accessibility | 6 |
| 10 | Practical HTML & Knowledge Check | 5 |

## Question format

```js
{
  id: 'html-6-04',          // unique: <course>-<level>-<nn>
  level: 6,                 // a level `number` from the course's `levels`
  topic: 'name, value & placeholder',   // short tag shown on the card
  question: `<p>…</p><pre><code>…</code></pre>`, // HTML; write "<" as &lt; inside code
  options: ['…', '…', '…', '…'],  // exactly 4 plain-text strings, shown literally
  correctIndex: 0,          // 0–3
  hint: '…',                // plain text, shown at the top of the lesson drawer
  lesson: `<h3>…</h3><p>…</p>`, // HTML mini-lesson
}
```

Questions play in array order, level by level. Spread `correctIndex` across 0–3; a test
fails if one letter holds more than 35% of the answers.

The expanded Git question files use `buildLevelQuestions` to assign ids and normalize
backtick-wrapped inline code in prompts and answer labels. Lesson content remains HTML.

## The CSS course (36 questions)

`css/`, id `css`, question ids `css-<level>-<nn>`. Six levels of six questions: CSS Basics, Selectors, Colours & Text, The Box Model, Layout, Responsive & Practical CSS. Plays at `/quiz/?course=css`.

## The JavaScript course (36 questions)

`javascript/`, id `javascript`, question ids `js-<level>-<nn>`. Six levels of six questions: First Steps, Values & Operators, Control Flow, Functions, Arrays & Objects, JavaScript in the Browser. Plays at `/quiz/?course=javascript`.

## The Python course (36 questions)

`python/`, id `python`, question ids `py-<level>-<nn>`. Six levels of six: First Steps, Numbers & Text, Decisions & Loops, Lists & Dictionaries, Functions, Practical Python. Plays at `/quiz/?course=python`.

## The Git & GitHub course (279 questions)

`git/`, id `git`, question ids `git-<level>-<nn>`. The original six levels and 36 questions remain unchanged. Eighteen more levels take the course to 279 questions:

| Level | Name | Questions |
|------:|---|----------:|
| 1–6 | Version Control Basics; Your First Repository; Branches; GitHub & Remotes; Pull Requests & Teamwork; Good Habits | 6 each |
| 7 | Terminal Navigation | 12 |
| 8 | Understanding Git Status | 12 |
| 9 | Staging and Committing | 12 |
| 10 | Fetch, Pull and Push | 12 |
| 11 | Branch Switching and Tracking | 12 |
| 12 | Git History and Inspection | 12 |
| 13 | Merge Conflict Resolution | 15 |
| 14 | Undoing Changes Safely | 15 |
| 15 | Git Ignore and Sensitive Files | 12 |
| 16 | Large Files and Repository Size | 12 |
| 17 | Stash, Restore and Recovery | 12 |
| 18 | Understanding Git Error Messages | 15 |
| 19 | Node.js, npm and Dependencies | 15 |
| 20 | Local Development and Debugging | 15 |
| 21 | Preview Branch Testing | 12 |
| 22 | Hosting and Production Deployment | 15 |
| 23 | Managing Codex and Claude Code | 15 |
| 24 | Independent Developer Challenge | 18 |

The Git course overview groups these into foundations, everyday Git, repair/recovery, and build/test/release. Terminal lessons distinguish Git Bash and PowerShell where command behavior differs. Plays at `/quiz/?course=git`.

## The Web Basics course (36 questions)

`web/`, id `web`, question ids `web-<level>-<nn>`. Six levels of six: The Internet and the Web, Addresses, Requests & Responses, Staying Safe, How Websites Are Built, Smart Browsing. Plays at `/quiz/?course=web`.

## Adding a course

1. Copy a course folder (for example `css/`) and give it its own `id`, `levels`, `questions`, `badges` and `nextStep` (the line the results page shows).
2. Register it in `index.js` (`COURSES`) and add a summary to `catalog.js`, including `short` (the button name) and `learn` (one line for the mode picker).
3. Add it to `loader.js` too (the quiz page loads one course at a time; `courses.test.js` fails if the lists differ).
4. Run `npm test`. The course plays at `/quiz/?course=<id>`.

The home-page **Pro Coder** card opens a picker with one button per entry of `catalog.js` (`courseModes.js` builds it), so a new course appears there without touching `learningCatalog.js`.
