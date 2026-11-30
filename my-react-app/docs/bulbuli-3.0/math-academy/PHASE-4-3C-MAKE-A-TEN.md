# Phase 4.3C — Make a Ten

The owner approved the next arithmetic phase from preview baseline `a2516ba46f75fa1d0f6a49d2fb9557b7a27fc67d`. Open **Addition and Subtraction** on `/math` and choose **Start Make a Ten**, or go to `/math?lesson=make-a-ten`.

## Lesson

The bilingual five-stage lesson teaches why bundling 10 ones into 1 ten preserves the sum. The student first adds 5 to 27 and sees 2 tens and 12 ones. They then bundle ten ones and see 3 tens and 2 ones, still 32.

- Discover shows all three block states and the equation. Understand offers three problems with separate add and bundle controls, a running total and an announced explanation.
- Guided practice gives four questions on loose ones after bundling and the resulting total. A wrong answer gets a targeted hint and a retry. First attempts remain separate from eventual correctness.
- Independent practice gives six generated items with no hints or correctness feedback until Review. Review reports actual responses and worked explanations. Restart clears the attempt.
- The Addition and Subtraction unit links the new lesson and suggests bundling ten pencils at home. Unit coverage remains partial. Inverse checking and exchanges across hundreds remain separate objectives.

The lesson reuses the shared LessonFrame, BaseTenBlock SVG, place-value arithmetic and Exchange workspace styles. A shared TensAndOnes renderer serves both regrouping lessons. The route is lazy-loaded. Session behavior and the existing per-tab lesson-star rule are preserved. There are no account XP or legacy progress writes, new curriculum units, game changes, dependencies or heavy assets.

## Validation

- Seeded and exhaustive model checks cover sum conservation, valid two-digit questions, zero loose ones, unique answer choices, reproducibility and bilingual copy.
- Focused lesson, catalog, journey and route run: **15 passed**. Production isolation, lint and production build passed. Full suite: **746 passed, 0 failed, 1 existing U1–U7 TODO**.
- Local Chromium verified keyboard, emulated touch, both languages and themes, and layout at 1440×900, 768×1024, 390×844 and 360×740. It checked that the total changed to 32 when adding and stayed 32 when bundling. Guided retry, deferred independent scoring, restart, URL reload and Back passed. Exchange a Ten passed the same browser regression.
- The route requested no unrelated lesson entry, game engine or Three.js. Storage instrumentation observed no account XP or legacy progress writes. Hosted acceptance, physical-device testing and manual screen-reader review remain outstanding.

## Performance

Same Cloud machine, lockfile and production build command. Gzip per asset uses level 6 and zero timestamp.

| Payload | Before raw | After raw | Before gzip | After gzip |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 729,157 | 729,484 | 202,882 | 202,975 |
| Make a Ten route above the cold map | | 19,214 | | 7,752 |
| Total production output | 8,073,718 | 8,083,900 | | |

The initial payload grew by **93 gzip bytes**. The cold lesson includes **3,451 gzip bytes** for its own entry and **4,301 gzip bytes** for requested shared assets. Output increased from 165 to 167 files. Phase 4.3D remains pending visual acceptance.
