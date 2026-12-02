# Math Academy lesson layout pilot

Baseline `8043290d85f3d9044ce9dc685ac537706aa30e92`. The shared frame groups navigation, lesson title and progress. On phones, the current stage is named beside the numbered progress markers, and primary actions span the lesson width. On desktop, diagrams and choices can sit side by side in shared visual-choice practice. Guided feedback stays adjacent to the primary action and independent responses are still scored at Review.

The pilot adapts four workspaces:

| Lesson | Direct path | Review focus |
|---|---|---|
| Count the Apples | `/math?lesson=counting` | Basket, draggable source and controls remain close. Rearranging still preserves the announced count. |
| Exchange a Ten | `/math?lesson=exchange-a-ten` | In Understand, choose 302 − 7. Hundreds, tens and ones appear above the running total, with trade controls alongside on desktop and below on phones. |
| Read the Bar Chart | `/math?lesson=read-the-bar-chart` | Chart and data table share the model panel, and the tally builder remains in a separate section. |
| From Rule to Graph | `/math?lesson=from-rule-to-graph` | The rule, graph and matching rows stay together, with controls alongside at desktop widths. |

Review presents scores before expandable worked answers in shared visual-choice lessons and the pilots. Existing lesson URLs, progress semantics, activity routes and XP behavior are preserved. Number World Challenge uses the updated frame with its existing selection and review flow.

## Validation
Full suite: 796 passed, zero failed and one existing U1–U7 TODO. Lint, production build, bundle isolation and whitespace checks passed.

Chromium opened all 32 lesson routes and moved into Understand in English and Bangla at 360, 390, 768 and 1,440 pixels, with no horizontal page overflow. All four pilots and Number World Challenge passed deeper browser regressions, including both themes, keyboard, touch emulation where applicable, retries, deferred feedback and Back. Counting also verified drag, tab-local stars and resume. Chart and graph verified expandable worked answers. Instrumentation observed no local XP or legacy game progress writes. The Math routes made no eager game-engine or Three.js requests. Hosted appearance, physical devices, native on-screen keyboards and manual screen-reader checks remain pending.

## Performance

Production builds used the same workspace and lockfile. Gzip sums per file use level 6 and zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 733,135 | 733,182 | 204,196 | 204,219 |
| Shared lesson JS and CSS | 4,341 | 7,308 | 1,979 | 2,581 |
| Total production output | 8,018,138 | 8,023,212 | | |

The initial arcade entry grew by 23 gzip bytes. The shared lesson assets grew by 602 gzip bytes and are loaded on lesson routes. Output grew from 205 to 206 files.
