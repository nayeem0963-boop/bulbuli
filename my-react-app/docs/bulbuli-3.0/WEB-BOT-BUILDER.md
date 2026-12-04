# HTML & Web Bot Builder

Lives in the Maker Lab of the Build & Create zone (`src/arcade/WebBotBuilder.jsx`, rules in `webBotLogic.js`, tests in `webBotLogic.test.js`).

- **Missions** (4) with a checklist, step-by-step hints (a hint is for the first unfinished step) and 1-3 stars (3 with no hints, 2 with one or two, 1 with more). Mission XP is paid once per mission (`web-mission-<id>`: 10, 10, 15, 15). Best stars are saved in the `roboforge-3d` record as `webMissionStars`. **Free Build** keeps its own page and still earns the original `web-builder` (10) and `web-builder-page` (15) XP once.
- **Safe preview**: blocks are structured `{ id, tag, text }` and drawn as React elements, so the words are always plain text (no `dangerouslySetInnerHTML`). A preview `<button>` makes the bot answer from a fixed list (`botReply`), with the heading and button text shown only as text.
- **Editing**: edit a block's text inline, move it up or down, or delete it. `Clear page` is an outlined red button, `Add to page` a filled teal one.
- **Your HTML**: indented, with a small tokenizer (`highlightHtml`) colouring tags and text through spans, and a Copy HTML button (Clipboard API with a textarea fallback) that shows "Copied!".
- Bangla strings for the new labels need a native review.
