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
Redesigned after the reference picture the owner supplied: a plump songbird, not the earlier round "Mochi" puffball. Dark brown head with a
pointed crest, a red cheek patch and a bright eye, a dusty-pink body with soft feather scallops, a red patch at the rump, long **layered
wings** (six fanned flight feathers with short covert feathers over them) and a **fanned five-feather tail** with pale tips. The camera
sits behind the bird, so wings and tail face the player; the bird is turned to a three-quarter view and looks back over its shoulder, so
the red cheek and the eye always show, as in the reference. It **hops and flaps faster when a letter hits** and **wobbles and droops when a word is missed**. Still cosmetic only.
The home-page tile (Typing page) shows the same bird as a small inline SVG.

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
