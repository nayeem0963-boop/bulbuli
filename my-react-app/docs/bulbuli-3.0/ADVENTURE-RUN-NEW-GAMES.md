# Bulbuli Adventure Run 3D: Number Dash and Pattern Run

Branch `quiz-per-course-loading`. The Adventure Run card listed four modes, but two (Number Dash and Pattern Run) said "Coming soon". Both are now playable games inside Bouncy Hop 3D, the game behind the card. Rules, scoring, hearts, pace and the XP formula are the same as in every other target (`xpForRun` is unchanged).

## How it plays

The ball bounces by itself; the child steers onto the right tile. In these modes **every row asks its own question**, shown in the badge at the top of the screen, and the right tile is the answer.

**Number Dash** (`?track=dash`): number facts, ages 6 to 10.

| Target | Row asks | Learning |
|---|---|---|
| Make 10 | `7 + ? = 10` | number bonds to 10 |
| Make 20 | `14 + ? = 20` | number bonds to 20 |
| Doubles | `6 + 6 = ?` | doubles up to 10 + 10 |

**Pattern Run** (`?track=patterns`): what comes next, ages 6 to 10.

| Target | Row asks | Learning |
|---|---|---|
| Number patterns | `4, 8, 12, ?` | steady steps of 2, 3, 4, 5 or 10, going up (and sometimes down) |
| Growing patterns | `1, 2, 4, 7, ?` | the step grows by one each time |
| Shape patterns | `● ■ ● ■ ?` | repeating patterns AB, ABC, AAB and ABB |

Wrong answers are near the right one (a neighbour, the number in the sum, the step away), never repeated and never above the total. When a child lands on a wrong tile or falls, the toast shows the whole working-out, for example "Oops! 9? Look: 9 + 1 = 10." or "Whoops! 0, 4, 8, 12.", so every mistake teaches. Practice mode never loses hearts. English and Bangla (Bangla digits in the badge and the toasts).

## Where it appears

The Adventure Run card opens the mode picker with four playable modes. `src/catalog/learningCatalog.js` is a protected shared file and still lists the two as coming soon, so `src/games/bouncy-hop/adventureModes.js` swaps them for the playable versions (applied through `src/catalog/liveModes.js` in the card and the picker, next to the Pro Coder course modes). The card's tagline and "you'll learn" line mention number facts and patterns. Once the catalogue file is updated with owner approval, `adventureModes.js` and `liveModes.js` can be removed.

## Code

`engine.js`: new targets in `MODES` and `TRACKS`; `buildQuestion` makes a row's tiles plus its prompt and working-out (`questionFor` still returns just the tiles); rows carry `prompt` and `explain`; `targetFor` returns the question of the row the ball is hopping to. `BouncyHopGame.jsx`: the badge, the toasts and the results label. `text.js`: names, hints and wording in both languages.

## Validation

822 tests pass. New tests check, over 40 random games per target, that every row has exactly one right tile with distinct labels, that the right tile is the right maths (the bond adds up to the total, the double is double, the steps are steady or grow by one, the shape pattern repeats), that no tile is above the total, that the badge shows the next row's question and moves on after a landing, that wrong and fall events carry the working-out, that the same seed gives the same questions, and that XP and the summary follow the existing rules. A comparison against the engine before this change over 4,250 rows of the older targets (counting and vowels, English and Bangla) found no differences, and a snapshot of them is in the tests. The card helper is tested too.

Chromium (WebGL): the Adventure Run picker shows four playable modes with the right links; each new track's start screen offers its three targets; practice rounds show the question in the badge and the numbers or shapes on the tiles; the wrong-answer hints appear; no page errors. The game's JavaScript grew from 13.0 KB to 14.2 KB gzip, and loads only when the game is opened.

Not verified: a full round played to the end by a person on a phone, spoken lines (the existing audio only says the target name in English), and a Bangla speaker's review of the new wording.
