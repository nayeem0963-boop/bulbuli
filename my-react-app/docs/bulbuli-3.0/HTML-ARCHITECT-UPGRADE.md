# HTML Architect 3D — upgrade

Branch `quiz-per-course-loading` (PR #5, draft). The game keeps its rules, scoring and XP formula (`xpForClear`); it gains a
spoken coach, the 3D objects its levels already promised, and two new chapters.

## What changed

**Mochi, the coach, who speaks**
- Bulbuli's bird in the code panel is replaced by Mochi (`MochiArt`, animated; her beak moves while she talks). The
  idle / happy / thinking / worried moods keep their motion.
- Spoken help uses the shared `useMochiSpeech` hook (`src/arcade/useMochiSpeech.js`, also used by Shape Explorer): a 🗣️ switch
  in the game header (same on/off choice as the lessons and other games, remembered on the device) and a **🔊 Listen**
  button in Mochi's bubble. She reads the level instructions when a chapter opens, each hint, the result of *Check Code*, and
  the "stuck" nudge — not every typo while typing. The site mute switch silences automatic speech; Listen always works.
- `spokenHtml.js` turns `<h1>`, `</ul>` and `href=""` into words ("h 1 tag", "closing u l tag", "href attribute").
  English only (the game's text is English).

**3D objects that were promised but never built** (levels 3–4 already named them)
- `<ol>` → staircase, one coloured step per `<li>`
- `<a href>` → glowing portal door labelled with the link text
- `<div>` → room partition, one window panel per `<div>` (up to three)

**Two new chapters** (6 chapters, up to 18 stars)
- 5 *Tables*: `<table> <tr> <th> <td>` → a tiled floor; heading tiles are teal, one tile per cell, the floor re-centres as rows and
  columns are added or removed.
- 6 *Page Layout*: `<header> <nav> <main> <footer>` → roof banner, side pillars with one lamp per link, great hall stage, base slab.
- New tags are in the palette (Tables, Layout groups), with tips and "insert example" snippets.

## Mochi on the island
The brown 3D bird (flat-shaded, plain) is replaced by a 3D Mochi built from the same shapes as the app's mascot: coral body, mint
face and tummy, rosy cheeks, catchlight eyes that blink, golden beak, three crest feathers, scarf and soft round wings. She
keeps the old bird's behaviour: breathes, glances around, turns toward each new object, hops and flaps when something is built.

## Review pass
- **Tap a goal, hear about it:** the goal pills (`<table>`, `<tr>` …) are buttons. Tapping one makes Mochi explain that tag (spoken when
  spoken help is on, with an "Insert at cursor" example) until the code changes.
- **Screen readers:** the 3D view's label lists what has been built so far ("Built so far: a staircase, a portal door.").
- **Reduced motion:** the island no longer auto-rotates when the device asks for reduced motion.
- **Phones:** the six chapter dots scroll inside the header and keep the current chapter in view; no horizontal page overflow at
  390x844 or 844x390.

## Notes
- XP: each chapter still pays `xpForClear` (20 XP first clear + 10 per star improvement), so two more chapters mean more XP
  can be earned in total; nothing already earned changes. The card says "6 chapters · up to 18 stars".
- Build baseline: `docs/qa/dist-baseline.txt` has two more shared files (`spokenHelp-*.js`, `useMochiSpeech-*.js`), because Shape
  Explorer and HTML Architect now share the voice hook. No other bundle changed shape.
- Tests: `src/components/html_architect/htmlArchitect.test.js` (levels, starter code, well-formed solutions, spoken tags).
  Browser walk-through (all six chapters solved, spoken lines, Listen, switch) was run on a production build with a stubbed
  speech engine. Real-device voices are not verified.
