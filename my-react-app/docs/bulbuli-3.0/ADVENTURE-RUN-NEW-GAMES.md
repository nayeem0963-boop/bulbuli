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

## Spoken help (update 2)

Bouncy Hop used to say only the target's name, in English, once at the start. It now talks the way Shape Explorer and the lessons do:

- **Hear how to play** (start screen): reads the selected target's instruction and how to steer.
- **Read the question aloud** (the 🗣️ button next to the pause button, or the **Q** key, in Make 10, Make 20, Doubles and the pattern targets): reads the row ahead's question in words ("2 plus what equals 10?", "4, 8, 12. What number comes next?", "square, triangle, square. Which shape comes next?"). Questions are not read automatically, because a hop takes about a second.
- **Spoken feedback**: a wrong tile or a fall says the working-out in words ("Whoops! 2 plus 8 equals 10."), milestones are cheered ("10 good hops! Amazing!") and the end of a round says how many good hops there were. Correct hops stay silent, so the rhythm is not interrupted.
- A **Spoken help** switch in the settings turns the automatic speech off; the Hear and Read buttons still work. The setting is the one the lessons and Shape Explorer use, so a child sets it once. The site's Sound switch silences the automatic lines.
- Mochi's voice: the best female voice the device has (`src/arcade/mochiVoice.js`). **Bangla** lines are now written for every target and are spoken when the device has a Bangla voice; if it does not, the game stays quiet and says so under the Hear button, instead of reading Bangla with an English voice.

Code: `spoken.js` (symbols to words, English and Bangla), `audio.js` (`say` now uses Mochi's voice, `force` for the buttons, `stopSaying`), `src/arcade/spokenHelp.js` (the shared setting), and the wiring in `BouncyHopGame.jsx`. Scoring, XP and the rules are untouched.

Tests (828 pass): every question and working-out the game can make has a spoken form with no symbols left, in both languages; every target has a spoken line in both languages; the shared setting is remembered. In Chromium with a stand-in speech engine: nothing is spoken on load; Hear, the read button and the Q key speak the right lines in the female voice; a mistake speaks the working-out; with Spoken help off nothing is spoken automatically but Q still reads; Bangla speaks with a Bangla voice and stays silent with a note without one. Not verified: real voices on real devices.

## Where it appears

The Adventure Run card opens the mode picker with four playable modes. `src/catalog/learningCatalog.js` is a protected shared file and still lists the two as coming soon, so `src/games/bouncy-hop/adventureModes.js` swaps them for the playable versions (applied through `src/catalog/liveModes.js` in the card and the picker, next to the Pro Coder course modes). The card's tagline and "you'll learn" line mention number facts and patterns. Once the catalogue file is updated with owner approval, `adventureModes.js` and `liveModes.js` can be removed.

## Code

`engine.js`: new targets in `MODES` and `TRACKS`; `buildQuestion` makes a row's tiles plus its prompt and working-out (`questionFor` still returns just the tiles); rows carry `prompt` and `explain`; `targetFor` returns the question of the row the ball is hopping to. `BouncyHopGame.jsx`: the badge, the toasts and the results label. `text.js`: names, hints and wording in both languages.

## Validation

822 tests pass. New tests check, over 40 random games per target, that every row has exactly one right tile with distinct labels, that the right tile is the right maths (the bond adds up to the total, the double is double, the steps are steady or grow by one, the shape pattern repeats), that no tile is above the total, that the badge shows the next row's question and moves on after a landing, that wrong and fall events carry the working-out, that the same seed gives the same questions, and that XP and the summary follow the existing rules. A comparison against the engine before this change over 4,250 rows of the older targets (counting and vowels, English and Bangla) found no differences, and a snapshot of them is in the tests. The card helper is tested too.

Chromium (WebGL): the Adventure Run picker shows four playable modes with the right links; each new track's start screen offers its three targets; practice rounds show the question in the badge and the numbers or shapes on the tiles; the wrong-answer hints appear; no page errors. The game's JavaScript grew from 13.0 KB to 14.2 KB gzip, and loads only when the game is opened.

Not verified: a full round played to the end by a person on a phone, spoken lines (the existing audio only says the target name in English), and a Bangla speaker's review of the new wording.
