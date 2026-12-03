# Key Quest upgrade: gameplay feedback, keyboard and dashboard

No XP system was added or changed in this pass (the existing XP and level tiles are untouched).

## Gameplay
- **Clear focus:** the prompt is drawn word by word. The current word has a soft highlight, finished words fade a little, and the next
  character pulses. Long sentences and stories scroll so the next character is always in view.
- **Streak:** a live "🔥 N in a row" chip and a "next goal" chip. Milestones at **5, 10, 20** (then every 20) show a short pop-up message
  and play a rising chime. A typo resets the streak. The result screen shows the best streak of the round.
- **Gentle typo feedback:** the prompt shakes briefly, the wrong key flashes soft red on the on-screen keyboard, and a low, quiet "bloop"
  plays. Nothing is lost or locked.
- **Timer:** timed lessons show a clock chip that turns red and pulses in the last 10 seconds. Result screens keep Retry, Next lesson
  and Back to dashboard.
- **Sounds (Web Audio, no files, `keySounds.js`):** key click, two-note word chime, typo bloop, milestone arpeggio, end fanfare. All
  follow the existing sound toggle in the header (muted = silent).

## Keyboard and finger guide
- The next key glows and pulses. Pressed keys animate for both physical typing and **taps on the on-screen keys** (taps type the key and
  never steal focus). Punctuation used by a sentence or story gets its own small key row, so touch players can finish it.
- Finger zones are clearer (stronger colours plus a colour legend: pinky, ring, middle, index, thumb).
- "Next key & Finger guide" is now one callout: a big key cap, the key name and the finger to use, tinted in that finger's colour.
- Mobile input: the field keeps focus when a key is tapped; if focus is lost it turns amber and says "Tap here to keep typing";
  tapping the prompt refocuses it. Field text is 16px so phones do not zoom.

## Dashboard and navigation
- Order is now: welcome, **one clear next step** ("Start your adventure" / "Continue"), the three practice cards, then progress.
- Practice cards have a colour accent, a mini progress bar and an "Up next" badge on the recommended one.
- "Back to dashboard" sits at the top of the quest, the fullscreen and sound buttons stay in the header, and all wrap on phones.
- Reduced-motion players get no shake, pulse or pop animations.

## Files
`key-quest/index.jsx`, `key-quest.css`, `text.js` (English and Bangla, new keys: `tapToKeepTyping`, `streakLabel`, `nextGoal`,
`bestStreak`, `recommended`, `tapKeysHint`, `fingerLegend`; the Bangla wording needs a native-speaker check), new `keySounds.js`,
`feedback.js` and `feedback.test.js`. The engine and saved data are unchanged.

## Checked
`npm test` (877 tests), lint, production build; browser runs on desktop (keyboard) and phone (touch) for dashboard, quest, streak
milestone, key highlight and Back to dashboard, with no page errors. Sounds themselves were not heard (headless browser).
