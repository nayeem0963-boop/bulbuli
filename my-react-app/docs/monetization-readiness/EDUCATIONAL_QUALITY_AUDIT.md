# Educational quality audit

## Method
- All 493 Pro Coder prompts, options and marked answers read; course validator clean; Python/JavaScript snippet outputs run where extractable; a handful of Git commands run in a temp repo. Lessons and hints sampled only.
- Math Hero Pro/Pro+: 300,000 generated questions checked (answer present, four distinct choices); 120,000 equation-form answers re-evaluated independently. No failures.
- Math Master: all 100 prompts, answers and explanations read; existing curriculum verify test passes.
- Brain Challenge verbal and odd-one-out banks and number rules read.
- No wrong answer key found in anything reviewed.

## Verified defects, fixed
1. Key Quest "home words" lesson (keys asdfjkl;) asked for g and h in glad, half, shall, flash, hall, dash, contradicting the file's own rule. Replaced with all, add, lad, alas, asks, fad. Regression test added.
2. Brain Challenge verbal item said "A bird lives in the sky" (inaccurate). Now "A bird flies in the sky. A fish swims in the ..." in English and Bangla (Bangla needs native review).

## Verified weaknesses, not changed
| Finding | Evidence |
|---|---|
| Correct option is uniquely the longest, so guessable | Git 211/279, Web 29/36, CSS 16/36, HTML 32/70 (chance is about 25%) |
| Pro Coder keeps no course progress across reloads | quiz/engine.js writes only theme and Git mastery |
| Pro Coder lessons and questions English only | home card says so for lessons |
| Sky Science and World Explorer content unreviewed by humans | review.accuracy and review.bangla are "pending"; contentGate blocks release (not shipped) |
| "About 2 miles" for a 10 s thunder count | correct, but Bangladesh learners use km |

## Per activity
| Activity | Objective / progression | Accuracy | Bangla | Feedback / instructions |
|---|---|---|---|---|
| Pro Coder courses | clear, levelled | keys correct | none | hint and lesson per question |
| Math Hero (3) | clear, graded | verified (Pro, Pro+) | present, not native-reviewed | explanation and tip (Pro, Pro+) |
| Math Master | levels 1-10, age 12+ | verified | UI text only checked | hint, explanation, steps |
| Brain Challenge | 4 levels | correct | present | explanation |
| Key Quest | staged rows | one defect fixed | UI present; word meanings English only | not exercised |

## Not assessed
Visual accessibility, keyboard and screen-reader behaviour, mobile layout, performance, and completion flows need a browser. Static signals only: most game folders use aria attributes and reduced-motion rules; html-architect, discovery-labs and world-explorer-live showed no reduced-motion rule in their own folder (shared CSS not checked); html-architect has very few aria attributes and almost no Bangla text in its index.jsx.
