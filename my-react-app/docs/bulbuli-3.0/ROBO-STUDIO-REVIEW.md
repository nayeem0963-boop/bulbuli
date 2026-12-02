# Robo Studio ("Meet Bibo") — review and fixes

Branch `quiz-per-course-loading` (PR #5, draft). The hub's four labs are unchanged; the "Program Bibo!" arena and the logic puzzle got fixes
and more content. Their rules now live in `src/arcade/roboStudioLogic.js` (tested by `roboStudioLogic.test.js`).

## Bugs found and fixed
1. **The Step button did nothing useful.** It was wired as `onClick={runStep}`, so the click event arrived as the "command", which no
   rule recognises: the block advanced but Bibo never moved. It now runs the next block.
2. **Turn right turned left.** Directions were ordered east, north, west, south, so "Turn right" from facing east pointed Bibo up the
   screen. They now go clockwise (east, south, west, north), and Bibo shows a small arrow for the way it faces.
3. **"Collect the gem" never needed the gem.** The 💎 was decoration. Now the gem is picked up by stopping on it; missions that need it
   (3, 5, 6) say "Grab the 💎 first, then reach the ⭐!" if you get to the star without it. In missions where it is optional it gives a
   one-time +5 XP bonus.
4. **Run did nothing once a program had finished** without reaching the star (no message). It now restarts the program from the start,
   and a program that ends early says so.

## Added
- Three new missions (6 in all): *Zig-zag*, *Gem on the way*, *The gem maze*. A test searches every mission and checks it can be won
  within the 16-block limit.
- Five more logic puzzles (6 in all, with a "Next puzzle" button); each pays its 10 XP once (the first keeps its old reward key, so
  nobody is paid twice).
- XP is unchanged otherwise: 50 per mission, once. A browser run confirmed the mission pays once and a repeated puzzle answer pays nothing.



## Round 2: the Maker Lab and the web builder
Found:
- The HTML builder said "Nice page! +10 XP" every time, even for `<p>` and `<button>` and for repeats, when it paid nothing (XP only came
  for the first `<h1>`). Messages now say what was really earned.
- It built one element at a time, so there was no page to look at; the beat bot lost your beat on reload and had one fixed speed.

Changed:
- **Page builder:** add up to 6 elements (`<h1>`, `<p>`, `<button>`), remove any, see the page and its generated HTML (your words are
  escaped, so a typed `<b>` stays text). XP, each once: 10 for a heading (the old reward key) and 15 for a page with a heading, text and a button.
- **Beat bot:** your beat is saved on the device, three speeds (Slow, Normal, Fast), two beat ideas (Rock, Disco), and 10 XP once for
  playing a beat with at least 6 notes.
- **Pixel face:** a Mirror switch paints both halves of the face together; sending a non-empty face to the visor earns 5 XP once.
- Rules for all three are in `roboStudioLogic.js` and tested (`roboStudioLogic.test.js`).
