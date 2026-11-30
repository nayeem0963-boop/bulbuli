# Phase 4.3B — Exchange a Ten

The owner accepted Phase 4.3A and authorized this follow-up. The verified foundation commit was `ea2b1f0c5fe28319b0648bd8f52104a0d620b874`. Open **Addition and Subtraction** on `/math` and choose **Start Exchange a Ten**, or visit `/math?lesson=exchange-a-ten`.

## Scope

This bilingual lesson teaches subtraction of a single digit from a two-digit number when the ones digit is too small. It connects the place-value trade to subtraction and distinguishes the two actions. Trading 1 ten for 10 ones preserves the total. Removing ones then reduces it.

| Stage | Learner experience |
|---|---|
| Discover | Read the before, after-trade and after-subtraction block diagrams for 32 − 7 = 25. |
| Understand | Choose a worked problem, trade exactly one ten, and take away the ones. Read or hear the changed groups and total. A zero-ones example starts at 40. |
| Guided practice | Four questions ask for the ones after a trade or the difference. Explanations and hints refer to the relevant step. Retrying preserves the first answer. |
| Independent practice | Six generated questions, three per question type, show no hints or correctness before review. |
| Review | Inspect actual responses, correct answers, worked explanations, first-try accuracy and eventual guided correctness. Restart clears the attempt. |

The new route is lazy-loaded and uses the shared five-stage frame and Base-ten SVG. The curated examples and generated questions stay within nonnegative subtraction and require a single trade. Addition regrouping, exchanges across hundreds, and inverse-operation checking are outside this scope, so the existing `arithmetic.add-subtract` unit remains **Partial Coverage**. No curriculum unit, catalog activity, game route, progress record, XP policy or database behavior changed.

## Validation

- Pure tests cover value conservation across 10–99, trade and removal guards, unique correct choices, seeded generation, review scoring and bilingual copy. Route tests cover the new URL, preserved catalog counts and eager import isolation.
- Full suite: **740 passed, 0 failed, 1 existing U1–U7 TODO**. Focused lesson, route and production-isolation run: **16 passed**. Lint passed with 42 warnings, and production build and Git whitespace checks passed.
- Local Chromium verified keyboard interaction, the worked example, trading from 40 with zero ones, prevention of a second trade, subtracting after the trade, restart and browser Back. Deliberate misses produced 3/4 guided first tries, 4/4 eventual correctness, and 5/6 independent first tries. Independent questions withheld feedback.
- Touch, direct URL, reload, both languages and themes, and layout passed at 1440×900, 768×1024, 390×844 and 360×740. The earlier Join and Take Away flow also passed. Browser instrumentation found no game, Three.js or unrelated lesson entry requests and no writes to progress or XP.

Headless browser tests use emulated touch. Hosted visual acceptance, physical-device checks, manual screen-reader review, and Bangla educational review remain outstanding.

## Exact bundle comparison

The builds used the same machine, lockfile and production command. Gzip uses level 6, a zero timestamp and per-file compression. Cold lesson size counts the JavaScript and CSS requested beyond the map.

| Payload | Before raw | After raw | Before gzip | After gzip |
|---|---:|---:|---:|---:|
| Arcade JavaScript | 526,196 | 526,627 | 161,446 | 161,567 |
| Arcade CSS | 189,033 | 189,033 | 37,448 | 37,448 |
| Exchange lesson entry JS and CSS | 0 | 12,476 | 0 | 4,421 |
| Cold lesson shared assets | | 5,016 | | 2,561 |
| Total production output | 8,038,720 | 8,051,782 | | |

Initial arcade size grew by **121 gzip bytes**. Cold lesson size was **6,982 gzip bytes**, with three additional production files overall.

## Workspace visual refinement

The workspace now puts the running total above larger block groups and keeps problem selection and actions alongside them on wider screens. On narrow screens the total, blocks and controls stack in reading order. The available action is highlighted, with the existing accessible disabled state for the other action. Trading 1 ten visibly changes the block groups while the total stays fixed. Taking away ones updates the total and reveals the completed equation next to it. A live status announces the group counts and total. Discover, practice, scoring and session behavior are preserved.

Local Chromium verified the visual order at 1440×900, 768×1024, 390×844 and 360×740, keyboard operation, emulated touch, both languages and themes, and the full lesson flow. The test checked that 40 stayed 40 after a trade and became 34 after taking away 6. The route made no XP or progress writes and requested no game engines or unrelated lesson entries. Full suite: **740 passed, 0 failed, 1 existing TODO**. Lint and production build passed. Hosted visual review remains pending.

Compared with the original 4.3B build at `6928458af0d5a62bcc0b6cd806be966fb35836bd`, the initial arcade payload went from **199,015** to **199,019 gzip bytes**, and the cold lesson payload from **6,982** to **7,361 gzip bytes**. Both builds emitted 165 files. Total output went from **8,051,782** to **8,053,526 raw bytes**.
