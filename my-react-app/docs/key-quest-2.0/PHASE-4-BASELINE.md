# Key Quest Phase 4 Baseline

Recorded before the Word Adventure curriculum changes.

## Existing Sight Words lessons

The first five entries in `LEVELS.words` are the original saved lesson slots. Their array positions map to `words-0` through `words-4`; the lesson IDs below are stable curriculum IDs and must remain unchanged.

| Slot | ID | Current word pool |
| --- | --- | --- |
| 0 | `first` | cat, sun, dog, red, big, hat, cup, run, bed, map, fox, hop, box, jam, van, pet |
| 1 | `second` | star, book, play, tree, fish, moon, jump, rain, frog, kite, blue, sing, nest, warm, cake, drum |
| 2 | `third` | learn, bird, happy, green, water, smile, cloud, house, puppy, quick, music, thank, light, dream, brave, magic |
| 3 | `fourth` | friend, school, garden, planet, rabbit, yellow, little, bright, family, winter, puzzle, flower, wonder, kitten, basket, picnic |
| 4 | `fifth` | adventure, keyboard, together, sunshine, remember, kindness, triangle, yesterday, beautiful, discovery, wonderful, important |

## Existing progress record

`useGameProgress` stores the game record under `games['key-quest']` inside the shared `bulbuli.tutorial-progress.v1.<player>` value. Key Quest currently writes:

- `plays`: completed paid rounds.
- `lessons['<mode>-<index>']`: best stars for that stable array position; existing word slots are `words-0` through `words-4`.
- `bestStars[mode]` and `bestWpm`: existing summary values.
- `keySkills: { version: 1, keys: { [key]: { attempts, correct } } }`: bounded Phase 3 weak-key statistics.

Global XP remains in the same shared `gamification.totalXp` record and is awarded through `saveGameResult`. There is no persisted word-level spelling history. Phase 4 repetition will remain session-only and will not add a storage key or alter existing lesson progress.
