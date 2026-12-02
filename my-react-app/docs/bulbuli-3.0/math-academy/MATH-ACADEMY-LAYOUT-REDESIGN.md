# Math Academy layout redesign

Baseline `0f28c68` (`bulbuli-3-foundation`, "Give Count the Apples a playful Discover layout"). Layout only: no lesson content, scoring, progress semantics, XP behaviour or routes changed.

## Lesson screen

`LessonFrame` is the one shell for every lesson (`src/catalog/lessons/LessonFrame.jsx`, `lesson-frame.css`).

| Zone | What it holds |
|---|---|
| Top bar | Back link (an arrow on phones), lesson title, audio-feedback toggle |
| Progress track | One dot track with a ✓ on finished steps; the current step is named beside it |
| Stage | The activity: apples, diagrams, base-ten blocks, number lines |
| Coach | Mochi, the step title, the instruction text and the Tap to listen button |
| Action bar | Continue, Check answer, Next question, Start again. Pinned to the bottom of the screen |

Desktop puts the stage on the left and the coach on the right. Phones stack stage, coach and action bar. Phone landscape keeps the stage and coach side by side with a full-width pinned action bar. In Discover and Understand steps of the shared visual-choice lessons the coach runs across the top and the stage takes the full width.

Two ways to use the shell:

- **Zoned** (`stage`, `coach`, `actions` props): Counting and the 20 lessons that share `VisualChoiceLesson`.
- **Flow** (children): the 11 lessons that build their own question forms (Compare, Number Lines, Place Value, Join and Take Away, Exchange a Ten, Make a Ten, Check with the Inverse, Equal Groups, Share and Group, Remainders, Shape Properties) plus Number World Challenge. Their content sits in the stage card. Their buttons are in the same pinned action bar: a submit button is tied to its form with the `form` attribute, and lessons with their own `Question` component render into the bar through `LessonAction` (a portal exported from `LessonFrame.jsx`). Answer logic is unchanged.

## Academy home

The hero is a continue card with an animated Mochi and a large Start button; the parent summary is a text link. Each age band is a lane with an icon, title and age chip. Units are numbered tiles (1–12) with a star count and progress bar; an opened unit spans the row. The markup that `subjectRoutes.runtime.test.js` checks (`<details class="math-unit">`, `<summary>`, `aria-controls="math-parent-summary"`) is unchanged.

## Progress on the device

Lesson stars and "Continue" (`src/catalog/mathJourney.js`) are now kept in `localStorage` under the same per-player key (`bulbuli.math-journey.v1.<player>`), so they survive closing the tab and the browser. Progress that an earlier version kept only for the tab (`sessionStorage`) is still read, so nothing a player already earned is lost. Each save merges with what is stored, so a second open tab never erases lessons finished in the first. Signed-out players share the `guest` entry on a device; signed-in players keep their own. The Academy hero wording changed from "in this tab" to "on this device" (English and Bangla). Nothing is sent to a server, and XP, the database and the learning-event policy are untouched. Chromium check: finishing Counting, then opening a new tab, still shows "1/3 stars" and "Continue: Place Value".

## Audio

- **Tap to listen** is in every lesson. It reads the coach text first, then the stage text, and never the controls, answer options or feedback. Tap again to stop.
- **Audio feedback** speaks guided-practice feedback as it appears and the finish line at the review. The toggle is remembered (`bulbuli-lesson-audio-feedback`) and the site-wide mute silences it. Independent practice stays silent until the review.
- Speech uses the browser's own voices. `src/arcade/mochiVoice.js` picks the best female-named voice for the language, falls back to any voice for the language, and uses a slightly raised pitch. Counting's "Count aloud" and the home-page Mochi use the same picker.

## Mochi and avatars

- 3D Mochi (home page): eyes blink and follow the pointer, the head turns, the beak opens while she talks, rosy cheeks, a wing wave. Tapping her says a line in English or Bangla with a speech bubble.
- `MochiArt` (in `BirdArt.jsx`) is the vector Mochi for the lesson coach and the Academy hero: blinking, drifting eyes, and a talking beak while speech plays.
- The `bulbuli` avatar and its two pictures are removed. Mochi (`mochi.svg`) is the default avatar. A saved `bulbuli` id is no longer a valid id, so it resolves to Mochi.
- `src/achievements/render/avatarArt.jsx` is a protected shared file and is not edited. Mochi's avatar is an image avatar so that file already paints it.

## Validation

Full suite: 799 passed, zero failed and one existing U1–U7 TODO (three tests added for the voice picker). Lint reports no warnings in the changed areas. Production build and the bundle-isolation test pass; `docs/qa/dist-baseline.txt` drops the two deleted avatar pictures.

Chromium: all 32 lesson routes opened without page errors or horizontal overflow at desktop and phone width. A scripted player reached the review in 26 of 32 lessons. Place Value and Equal Groups were also driven by hand through Check answer and Next question in the action bar (Equal Groups finished guided practice). The other four (Compare, Number Lines, Check with the Inverse, Share and Group) need exact multi-digit or ordered answers the script does not produce; their code change is only the relocation of the buttons, with the same handlers and disabled conditions. A human pass over those four lessons is still recommended. axe-core (WCAG 2 A/AA, 2.1 AA, best practice) is clean on the Academy home, an opened unit, Counting, Find the Mirror Line and Place Value, in light and dark mode. Bangla and dark mode render correctly.

Not verified: real speech voices and Safari's rules for speech without a tap, a female Bangla voice per device, physical phones, manual screen-reader checks and hosted appearance.

## Performance

Baseline and new production builds from the same workspace and lockfile. Gzip level 6.

| Payload | Before | After |
|---|---:|---:|
| JavaScript, raw bytes | 3,393,924 | 3,407,193 |
| JavaScript, gzip bytes | 1,052,940 | 1,057,416 (+4,476) |
| CSS, raw bytes | 612,262 | 624,769 |
| CSS, gzip bytes | 122,764 | 125,352 (+2,588) |
| Files in `dist/assets` | 183 | 181 (two avatar pictures removed, none added) |

Largest changes in gzip bytes: arcade entry JS +1,916 and CSS +1,050 (about 1%), shared lesson shell `lessonText` JS +1,835 and CSS +1,547 (loaded on lesson routes), Mochi 3D scene +494. Each lesson file moved by 40 bytes or less.

Runtime (Chromium, 390 × 844, 4× CPU throttle, software WebGL, median of five runs on an otherwise idle machine):

| Home page with 3D Mochi | Baseline | New |
|---|---:|---:|
| DOMContentLoaded (ms) | 244 | 208 |
| Load (ms) | 1,063 | 1,010 |
| JavaScript transferred (KB) | 490 | 492 |
| Long tasks (count / total ms) | 3 / 664 | 4 / 803 |
| JS heap (MB) | 11 | 13 |
| Frames per second | 57 | 56 |

Lesson and Academy routes, measured earlier with another process running (noisy, three runs): JavaScript transferred rose by 2–3 KB per route (for example Counting 255 to 258 KB, `/math` 248 to 250 KB) and load times were within noise. The home page shows a small increase in long-task time (about 140 ms under 4× throttle) from Mochi's per-frame eye tracking. Software WebGL is not representative of a phone GPU, so a measurement on a real mid-range phone is still pending.

## Pending

- Hosted visual acceptance and checks on physical Android, iPhone and Windows devices, English and Bangla, with real voices.
- Whether lesson completion should award XP is untouched and needs owner authorization.
