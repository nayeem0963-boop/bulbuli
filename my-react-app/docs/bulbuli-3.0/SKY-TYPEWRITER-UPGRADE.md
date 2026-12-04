# Sky Typewriter 3D — word visibility, background and avatar

Branch `quiz-per-course-loading` (PR #5, draft). Rules, scoring, speed and typing are unchanged.

## Word visibility
- **A plate behind every word:** a dark rounded plate with a white rim (four colours, all keeping white letters above 6:1 contrast), so a
  word reads against sky, cloud and sun alike. The word being typed gets a gold rim that breathes.
- **Typed letters turn clear green**, the rest stay white, and a **bar under the next letter** shows where to press (bright on the word
  in progress, soft on the others).
- **Always on top:** words are drawn over the scenery in a fixed layer order (shadow, rim, plate, letters, marker), so a cloud drifting
  past can never hide one.
- **Bigger when far:** far words are drawn up to 1.9 times larger and shrink to true size as they arrive; a new word grows in
  instead of popping in (`wordScale` in `wordField.js`).
- **Spread out:** a new word is placed where it overlaps the words still far away the least, seen from the camera (`pickSpawnPosition`);
  on narrow screens the sideways spread shrinks to what can be seen, so words don't drift off the sides of a phone.
- **A rounded font that ships with the game:** Fredoka Bold (SIL Open Font License, `sky-typewriter/fonts/`). Before, the 3D text library
  downloaded its default font from a font server when the game opened, so a blocked or slow network could leave words blank.
- Fixed while testing: the letters were dimmed by the renderer's tone mapping (white came out light grey) and the per-letter colour was
  washed out; the letters now use their own material, and the green is given in linear light.

## Background
- A **gradient sky** (deeper blue overhead, a warm hazy horizon) and a soft **sun glow**.
- **Soft, smooth clouds** (rounded puffs that glow a little from within instead of flat grey facets), a **sea of cloud** far below, and
  gentle bobbing.
- **Rounder islands** with a little tree (and a bush on the bigger ones), soft light-haze with distance, softer sparkles.
- Gentler lighting (sky and ground colours, warm sun).

## Avatar
The bird is replaced by a **little blue and orange propeller aeroplane**, after the owner's "Code-Constructible Aeroplane" reference
(`PlayerAircraft3D.jsx`, group name `PlayerAircraft3D`; it was `PlayerBird3D`). Built from simple parts inside one parent group:
cylinder fuselage (blue body, orange bands, light-blue nose, tapering tail cone), a hemisphere glass canopy, box wings with orange tips,
a swept triangle tail fin, two tail stabilisers, a spinning two-blade propeller with a faint blur disc, and landing gear with wheels.
The nose points away from the camera, so the fin, wings and canopy show. It banks and bobs gently, flexes its wings, and **does a happy
barrel roll with a faster propeller when a letter hits** and **shudders and dips its nose when a word is missed**. Cosmetic only. The
home-page tile (Typing page) shows the same aeroplane as a small inline SVG.

## Flight feel, typing feedback and camera

- **Flight model** (`flightModel.js`, pure and unit-tested): the aircraft never snaps. Each key sets a *target* (x/y drift, roll, yaw, pitch toward the aimed word); a critically damped spring (`smoothDamp`, frame-rate independent) chases it. Bank is clamped to 18 degrees, pitch 10, yaw 12, and roll/yaw are coupled (turn toward a word = bank one way + yaw the same way). The target weight fades to zero about 1.4 s after the last key, so the plane auto-levels.
- **Typing feedback**: matched letters green, the next letter yellow, the rest white. Each correct key fires a tracer from the nose to the word plus sparks. Completing a word pops the pill (scale pulse), bursts a small cloud at the target, lifts the plane and gives a speed surge.
- **Surge** only affects scenery, wingtip lines and camera (never word speed), so gameplay balance is unchanged.
- **Camera** (`CameraRig`): position and look point are damped separately (spring-arm lag), with a slight roll follow, and FOV and pull-back widen on surge, keeping the word area steady near upper centre.
- **Wingtip lines** (`WingtipLines.jsx`): 48 pooled streaks whose rate and speed rise with surge.
- Tests: `flightModel.test.js` (limits, sign coupling, gentle start, 30 vs 144 fps, auto-level, lift/surge) and a `popScale` test.

## Pacing and fair failure

All numbers live in one object, `src/games/skyTypewriterConfig.js` (`SKY_TYPEWRITER_CONFIG`). Scoring, combo, XP and the Flight Ended stats are unchanged.

- **Warm-up**: a flight cannot end until 60 s of play AND 18 words (typed or recycled) have passed. A word that reaches the danger zone is recycled with a soft puff and a "Warm-Up Safe!" toast, and the combo resets. The HUD shows a `Warm-Up Safe` badge with the time (then words) left.
- **Feathers** (the 3 hearts): after the warm-up a miss costs one and opens a 1.5 s recovery window in which further misses are free. Every 10th word of a streak (x10, x20) restores one lost feather. The flight ends only when all 3 are gone.
- **Adaptive pace** (`skyTypewriterPacing.js`, unit-tested): each finished word gives a WPM sample timed from when the player could first start it, so waiting for a spawn is not counted. The last 6 words make the rolling WPM. The pace starts at 22 WPM (a word takes about 17 s to arrive, a new one every ~4 s), eases down quickly when the player is slower, quiet for 6 s+, or the sky is crowded (spawn gap up to +25%, speed down to -20%), and rises slowly (up to rolling WPM x 1.12) when the player holds 35+ WPM at 90%+ accuracy. Beginners also keep short words longer. The old per-score speed multiplier is no longer used.
- **HUD** is now a plain overlay on the stage (it used drei's fullscreen Html, which could sit above the canvas and be cut off).
- Tests: `skyTypewriterState.test.js` (warm-up, feathers, restore) and `skyTypewriterPacing.test.js`.

## Modes: Challenge and Free Practice

The start card has a mode picker (Challenge is the default). The mode is `state.mode` (`'challenge' | 'practice'`) and a flight keeps the mode it started in; Play Again repeats it.

- **Challenge**: everything above (warm-up, feathers, adaptive pace, target score, full XP). Unchanged.
- **Free Practice**: no Game Over and no target score. A word that reaches the danger zone is cleared with a soft puff and a "Word cleared" toast, and the combo resets. Words, accuracy, best combo and score are still tracked. The pace is gentler (Relaxed is the default) and the HUD has a Relaxed / Normal toggle plus an End Practice button, which opens the summary (status `SESSION_END`, titled "Nice Practice!").
- **XP and records**: practice XP is a quarter of the Challenge formula, capped at 30 per session, and the summary says "Practice XP (reduced)". Practice never changes the Challenge best score, wins, best accuracy or best combo (it only adds `practicePlays` / `practiceWords`).
- The HUD shows a small `Challenge` / `Practice` badge. Tuning lives in `SKY_TYPEWRITER_CONFIG.practice`.
- Bangla strings for the new labels need a native review.

## Also
- The home-page tile for the game (Typing page) shows Mochi and the same navy word plate with green typed letters.
- Tests: `skyTypewriterWordField.test.js` (distance size, grow-in, spread-out spawning). Browser runs on a production build: desktop,
  wide and phone portrait; no accessibility violations on the Typing page or the start screen, light and dark. The build baseline has the
  font file.
- Note: `removeChild` console error on the game page was already there before this change and is unchanged.
- `removeChild` console error, investigated (not fixed): it also happens on `main`. It fires when "Start flying" is pressed, when React
  removes a DIV from the canvas wrapper. Moving the HUD out of the `<Canvas>` (no drei `<Html>`) and adding an in-canvas `<Suspense>`
  around the words did not change it, so neither is the cause. The game plays normally; the next thing to try is a React DevTools
  trace of which node is moved.
