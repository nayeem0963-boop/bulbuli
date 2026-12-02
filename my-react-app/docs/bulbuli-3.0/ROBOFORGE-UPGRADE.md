# RoboForge 3D — upgrade

Branch `quiz-per-course-loading` (PR #5, draft). Build rules and the starter blueprints are unchanged.

## 1. Stars and XP (fixes XP farming)
Before: every win paid 3 stars and 25 XP, so a one-square custom build could be replayed for unlimited XP.
Now (`engine.js`: `parMoves`, `starsFor`, `rewardXp`):
- **Stars** come from the number of moves used against the shortest route (found by a breadth-first search over where the robot is,
  which way it faces and which cores it holds): shortest or better = 3, up to 2 extra = 2, more = 1.
  Starter par is 2, 2 and 3 moves (jumps skip ledges, as the game's own "needs a ramp or a jump" hint says).
- **XP** only on the starter blueprints: 25 on the first clear, +10 for each star above the previous best (so 25 to 45 on a first clear,
  nothing for a replay at the same stars). **Custom builds are practice**: no stars, no XP, no saved round.
- Players who already hold 3 stars on a blueprint from the old "always 3" rule keep them; they just can't earn more there.

## 2. Program mode
A switch above the grid: **Step by step** (the old buttons, now counting moves) or **Write a program**. In program mode the player
adds Move / Turn / Jump blocks and **Repeat** blocks (2–9 times, one level, blocks go into the repeat via its "add" target), up to 20
blocks. **Run** plays it at one block every 0.7 s, **Step** goes one block at a time (the next block is highlighted, for debugging),
**Pause**, **Restart**. A move that needs a ramp stops the program with a message; a program that ends early says how many cores it
collected. Stars use the number of *blocks* (a repeat counts as one plus its inner blocks), so loops are rewarded.

## 3. Animated 3D (`Scene.jsx`)
Smooth movement with a hop that grows with the distance (jumps arc), turns the short way round, a tumble off the edge when she falls,
a spin and bounce on a win, a spinning energy core that bursts into sparks when collected, real ramp shapes that rise toward the
neighbouring bridge, soft shadows under the floating blocks, a ring on the start platform, and a camera that glides after the robot
during a round.

## 5. Mochi coach
Mochi (animated, beak moves while she speaks) sits under the 3D view with a bubble that always shows the current advice: how to build,
how to program, "Energy core collected!", "That ledge needs a ramp or a jump", the result with stars. **🔊 Listen** reads it; the **🗣️**
switch is the shared spoken-help choice. She speaks the how-to once per mode and blueprint, then collected cores, falls, blocked
ledges, program endings and wins. Works in English and Bangla (Bangla needs a Bangla voice on the device).

## Also
- Phones: the 3D view and Mochi stay pinned while a round is on, so the robot is visible while using the command buttons below.
  On wide screens the 3D panel stays in view beside the program.
- Tests: `engine.test.js` covers par, stars, XP rules, move counting and the program model. A browser run on a production build
  confirmed 45 XP on the first clear, 0 on the replay, nothing for a custom build, program runs, the fall animation, the spoken lines
  (stubbed engine) and the phone layout. Real-device voices are not verified.

## Round 2: challenges, saved builds, sound, dark theme
- **Four new challenges** (7 blueprints in all): *Loop Lane* (a long lane: a Repeat block earns 3 stars with two blocks, six separate
  Move blocks earn 1), *Zig-Zag Path* (turning), *Gap Jumper* (walk, then jump gaps) and *Three Cores* (plan a route). Each shows a goal
  line and its star target. Every blueprint pays XP once, as before, so more blueprints means more total XP can be earned (up to 45 each).
- **Saved builds:** "Save this build" keeps up to 6 custom builds on the device (per player, guests share one list). They are checked
  when loaded (`parseBuild`), so damaged storage is ignored. Opened builds are practice builds (no stars/XP).
- **Sound effects** (`sound.js`, Web Audio, no files): step, turn, jump, bonk, core chime, fall slide, win jingle. They follow the site
  mute switch and start only after the first tap.
- **Dark theme:** the page, grid, program editor, Mochi's bubble and the 3D view (sky, lights, shadows) follow the app's dark theme.
- In program mode the result says "Done with N blocks" (blocks, not moves).

## Round 3: review pass
Fixed from the review:
- The robot sank into bounce pads (their surface is higher than a cube's); it now stands on top.
- On short wide screens the pinned 3D panel could be cut off; it now scrolls inside itself.
- Saved builds did not reload when a different player signed in on the same page.
- The next block in a program is now marked `aria-current="step"` for screen readers.

Added:
- **Hint button** (step mode and program mode): `solve()` (the same search that finds the shortest route) works out the next best
  command from where the robot is, and Mochi says it ("Hint: try Turn Right next."), or says there is no way from here. Hints are
  free (no star cost) and are spoken when spoken help is on.
- **Keyboard play** in step mode: ↑ / W move, ← → / A D turn, Space jump (a focused button keeps its own Space).
- **Undo / redo** while building (buttons, Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y), 30 steps.
