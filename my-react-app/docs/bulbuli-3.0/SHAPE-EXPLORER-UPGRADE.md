# Shape Explorer upgrade (update 1)

Branch `quiz-per-course-loading`. Presentation and audio only: scoring, XP, the save key (`shape-hunt`) and the game's route and catalogue entry are unchanged. The game's own tests still guard those (`learningCatalog.test.js`).

## What changed

**Mochi guide and audio**
- Every tab (Explore, Sort, Challenge) opens with Mochi and a speech bubble that gives the instruction, with a **Tap to listen** button. Mochi's beak moves while she speaks.
- **Spoken instruction**: opening a tab reads that tab's instruction.
- **Spoken facts**: choosing a shape says its name, sides and corners ("Square. 4 sides and 4 corners. 4 right angles.").
- **Spoken feedback**: sorting and challenge answers are read aloud, and now say why ("Not quite. Count the sides of the Triangle and try again."; "Not quite. The Square has 4 vertices. Try another shape.").
- An **Audio: on / off** button in the header turns the automatic speech off. It shares its setting with the lessons, so a child chooses once. The site-wide mute also silences it. The Listen button always works.
- English and Bangla, using Mochi's female-voice picker (`src/arcade/mochiVoice.js`). Nothing is spoken when the game first opens.

**Animation** (all switched off when the device asks for reduced motion)
- Panels slide in; a chosen shape pops in; **Turn shape** now turns with a springy ease.
- Facts appear as chips that pop in one after another.
- New **Show corners** button marks each corner with a numbered dot, appearing one by one so a child can count them (not shown for the circle). The symmetry line draws in.
- Shapes bob gently and wobble on hover. A correct sort flashes the group green and pops the shape; a wrong sort shakes the group and the shape. A right challenge answer pops with a sparkle; a wrong one shakes.

## Update 1b: Sort and Challenge fixes

**Sort.** Shapes did not move: a correct drop only greyed the shape out, and the old drag (HTML drag and drop) does not work on touch screens. Dragging now uses pointer events, so it works with a mouse, a finger or a pen: a floating copy of the shape follows the pointer, the group under it lights up, and on a correct drop the shape leaves the tray and appears inside its group (with its name). A wrong drop shakes the shape and the group and the shape stays in the tray. Tapping a shape and then its group still works (and a tap on a group with no shape chosen now says "Tap a shape first, then tap its group", instead of silently using the last explored shape).

**Challenge.** It asked one question, always the same. It now asks six different questions per game, picked at random from ten and mixing "which shape" (3 vertices, 5 sides, no corners, 4 equal sides, two long and two short sides) with "how many" (sides or corners of a shape, answered with number buttons). Each question is read aloud, has one right answer, gives spoken feedback with the reason, and moves on with a Next question button; a progress line and dots show where the child is, and the end screen offers Play again. Wrong answers can be retried.

**Scoring and XP are unchanged in kind**: a right answer still adds 5 points through the same `markComplete` call, and the first right answer still saves the result and XP exactly as before. Before, a right answer could be clicked again and again for 5 points each time; now each question scores once, so a challenge is worth at most 30 points.

Tests: a new set checks that every question has exactly one right answer among its choices, that a challenge has six different questions in a shuffled order, and that the English and Bangla copy match (812 tests pass). In Chromium the mouse drag, a real touch drag (touch events), the wrong-drop return, the tap flow, a full six-question challenge with 40 points (10 from sorting and 30 from the challenge) and Play again all worked, with no page errors.

## Night-sky (dark theme) fix

The game's original styles used `--ink` (near-black in the dark theme, kept dark for outlines) for text, so on a phone in dark mode the title, tabs, labels and the new Mochi guide were dark on dark navy and the shapes' dark outlines sank into their cards, which looked blurry. Text now uses `--text`, the selected tab keeps dark ink on its bright blue, the symmetry note uses the success colour, and shapes get a thin light rim in the dark theme only. Measured contrast in dark mode on a 450 px phone: title 16.2, intro 9.7, tabs 13.3, guide text 19.3, shape labels 13.3, fact chips 19.3 (4.5 is the minimum). The light theme is unchanged.

## Files

`src/games/shape-explorer/`: `index.jsx` (game), `shapes.js` (shapes, corner positions, spoken facts), `text.js` (English and Bangla copy, including the new spoken lines), `useShapeVoice.js` (voice and the audio setting), `shape-explorer.css`, `shapeExplorer.test.js`.

## Validation

810 tests pass (3 new: corner markers match each shape's vertices, Mochi can describe every shape in both languages, English and Bangla copy have the same keys). Lint and the production build pass; the bundle-file list is unchanged.

Chromium, with a stand-in speech engine: nothing is spoken on load; Listen speaks the instruction; choosing a shape, a wrong and a right sort, and a wrong and a right challenge answer each speak the expected line; turning Audio off silences the automatic speech while Listen still works; Turn shape rotates by 45 degrees; the corner markers match the vertex count; no page errors at desktop or phone width.

Size: the game's JavaScript went from 3.2 KB to 5.5 KB gzip and its CSS from 1.0 KB to 2.0 KB gzip. It loads only when Shape Explorer is opened.

Not verified: real speech voices (English and Bangla) on real devices.
