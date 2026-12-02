# Brain Challenge (Creative Design)

A new module on the **Creative Design** page (`/creative-design`), opening at `/play/brain-challenge`. Branch `quiz-per-course-loading` (PR #5, draft).

## Name
First called "IQ Test". It was renamed because twenty puzzles cannot score an IQ, and a title that promises one would mislead. "Brain Challenge" says what it is.

## What it is
Twenty brain puzzles, easy to tricky, no timer: five kinds at four levels each, easy ones first.

| Kind | Puzzle |
| --- | --- |
| Number patterns | what number comes next (adding, times, alternating steps, squares, growing steps, Fibonacci-style) |
| Picture grid | which picture fills the empty square of a 3 x 3 grid (shape, colour and number of pictures follow row and column rules) |
| Odd one out | which of 4 to 5 things does not belong |
| Words and logic | analogies and short reasoning, with a maths word problem at the top (English and Bangla) |
| Shapes and turning | which shape is the same as this one turned around (flipping is not allowed) |

A right answer is worth its level (1 to 4 points), so the hardest puzzles count most: 50 points in all. The result is a **Puzzle Explorer /
Thinker / Brainiac / Genius** band, a score, and a bar for each skill, with a review of every answer and why. **It is not an IQ
test and never shows an "IQ number"**: twenty puzzles cannot measure that, and a number could mislead a child. The page says so on the
start screen and on the result. Mochi can read a puzzle aloud (Listen) and says the result; the spoken-help switch is the shared one.

## Practice mode
Under the start button there is one practice button per skill. A practice set is eight puzzles of one kind (two at each level, none repeated),
and after each puzzle it shows whether the answer was right, which choice was right and why. Practice does not change the score, the best
band or XP (checked in the browser), and there is no Back button, so a checked answer stays checked.

## Colour-blind friendly
Picture-grid puzzles never rely on colour alone: orange shapes are plain, green ones are striped and blue ones are dotted. Right and wrong
answers in practice are marked with ✓ and ✗ as well as colour.

## Fairness (tested)
Every test is built from a random seed (`engine.js`, `questions.js`); `brainChallenge.test.js` builds 150 of them and checks that every puzzle has
distinct choices and exactly one right answer:
- number patterns: only one rule fits the shown numbers (an ambiguous pattern such as 2, 3, 5, 8, which is both Fibonacci-style and
  growing-steps, is rejected and rebuilt), and only the right choice continues it;
- picture grids: every row and column uses each value once, and the right choice is the hidden square;
- turning shapes: exactly one choice is the shape turned around; the flipped copy is always one of the wrong choices.

- odd-one-out number rows: four numbers share a rule (even, square, prime, multiples of 3 to 15, cubes, triangle numbers...) and no
  other number breaks a rule the rest follow. The review pass found `2, 3, 5, 7, 9` was ambiguous (2 is the only even number) and
  replaced it;
- the pools are big enough that a repeat attempt looks new: 6 odd-one-out puzzles and 4 word puzzles at each level (6 attempts in a
  row gave 6 different sets).

## XP and saving
Result saved as `brain-challenge` (plays, best points, best band). XP is paid for the first result (20 XP, plus 15 for each band reached) and then
only for reaching a higher band (15 each), so the most a player can ever earn is 65 XP and repeating the test earns nothing.

## How it is wired (no protected file was edited)
`src/catalog/learningCatalog.js`, `src/games/registry.js` and `src/App.jsx` are protected, so:
- the card lives in `src/catalog/extraEntries.js` and is added to the subject page (`SubjectPage.jsx`), its dashboard group
  (`subjectDashboardData.js`) and the home subject card's count (`SubjectExplorer.jsx`);
- the page is a route added in `subjectRouteElements.js`, at `/play/brain-challenge` because `App.jsx` treats `/play/` addresses as arcade pages
  (language, header, no floating dark-mode button). It is a lazy chunk, so it loads only when opened;
- `docs/qa/dist-baseline.txt` has the new build files (the page's script and style, and some shared pieces it now splits out).
If the card is ever moved into the protected catalogue with owner approval, delete `extraEntries.js` and its three uses.

## Page title
The app's route titles don't know `/play/brain-challenge`, so the page sets its own title and description ("Brain Challenge | Bulbuli" / "ব্রেন চ্যালেঞ্জ | Bulbuli").

## Also fixed while here
Colour contrast of the subject pages' eyebrow label (light and dark) and the "Start here" kicker (dark) on the Math, Coding, Typing and
Creative Design pages.
