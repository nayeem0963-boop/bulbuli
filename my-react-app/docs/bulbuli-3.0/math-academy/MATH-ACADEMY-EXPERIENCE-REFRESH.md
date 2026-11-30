# Math Academy experience refresh

Baseline `6184951b150b7f966f67c66276227ab6d0e47255`. This visual and interaction pass preserves all 12 units, four entry bands, four primary Math catalog activities, and existing lesson and game links.

## Design and learning behavior

- Math Academy uses a warm home-style canvas, a single header with the existing Bulbuli character image, four visually distinct bands, and high-contrast lesson actions. The Tailwind utilities are prefixed, generated with the existing Tailwind dependency and ship without a global reset. Regenerate them with `node scripts/build-math-academy-css.mjs` from the app directory.
- The main CTA resolves the most recent unfinished lesson or the first unfinished topic in the suggested sequence. A valid Math Hero run can still resume when there is no instructional lesson history. All units remain open. This resumes at the topic; it does not preserve responses mid-lesson.
- Stars reflect lessons that reached Review in the current tab, per player. Only the last opened lesson and completed lesson slugs are stored under the dedicated session-storage key. The existing progress and account XP records are untouched. Reviews show a reduced-motion-aware star celebration without an XP award.
- Parent / Educator Summary explains what the stars represent. When enabled, every expanded unit shows a bilingual “Why this matters” note and one offline practice activity. Unit details continue to disclose planned work.
- Counting Understand lets learners drag an apple to the basket with a mouse or touch, tap the apple, or use keyboard-operable add and remove buttons. Rearrange spreads or groups the same objects and explicitly reports that the quantity stayed constant. This introduces conservation through manipulation. Guided practice connects pictures with numerals. The first mistake outlines and gently highlights the collection. A second mistake adds a numbered counting guide and a simpler instruction. Independent practice still defers feedback until Review.
- Tap to Listen narrates prompts using the device speech service. Optional count cues speak the new total and respect the arcade mute setting. The lesson displays text and reports unavailable speech if a voice cannot play. The test harness checks English and Bangla speech dispatch. Audible voice availability depends on the browser and installed voices.

## Validation and performance

- Full suite: **742 passed, 0 failed, 1 existing U1–U7 TODO**. Focused route, catalog, journey and counting tests: **17 passed**. Lint passed with 42 existing warnings. Production build, isolation and whitespace checks passed.
- Local Chromium verified the map at 1440×900, 768×1024, 390×844 and 360×740 in both languages and themes. It exercised the parent toggle, mouse and emulated touch drag, keyboard counting, unchanged quantity after rearranging, two levels of guided hints, independent review, stars, and the next-topic CTA after reload. Speech calls used a test stub to verify locale and content. No legacy progress or XP writes or eager game engines were observed on the map or counting route.
- The initial JS and CSS bundle went from **199,019** to **202,882 gzip bytes**. The counting entry alone went from **1,363** to **2,495 gzip bytes**, excluding shared code. Both production builds emitted 165 files. Total output grew from **8,053,526** to **8,073,718 raw bytes**. Gzip is level 6 with a zero timestamp, per file, from the same Cloud machine and lockfile.
- Hosted visual acceptance, actual audio playback on devices, physical touch-device testing and manual screen-reader review remain outstanding.
