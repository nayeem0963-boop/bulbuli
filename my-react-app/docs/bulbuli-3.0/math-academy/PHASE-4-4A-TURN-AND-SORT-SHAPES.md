# Phase 4.4A — Turn and Sort Shapes

Baseline `d553ef1071daf7b59d39d450c586e59e1fc6438c`. Open **Shape Properties** on the Math Academy map and choose **Start Turn and Sort Shapes**, or visit `/math?lesson=turn-and-sort-shapes`.

## Lesson

- Discover compares triangles, rectangles, a square and a slanted quadrilateral. A square is taught as a special rectangle because it has four right angles and four equal sides.
- Understand lets learners choose from six figures, rotate them in 45° steps and reset. The diagram changes orientation while the properties and classification stay the same.
- Guided practice gives three classifications with a retry hint. Four generated independent items use varied orientations and defer feedback to Review. Review includes the diagrams, actual first answers, and worked explanations.
- The lazy bilingual lesson under `src/catalog/shape-properties/` uses procedural SVG and shares the existing lesson frame and tab-local journey. Shape Explorer remains linked from the same unit. The lesson covers three mutually exclusive answer choices, with squares included under rectangles. Line symmetry and measurement are outside this lesson.

## Validation
Full suite: 760 passed, 0 failed, and one existing U1–U7 TODO. Lint, production build, bundle isolation, and whitespace checks passed.

- Model tests cover all authored shapes, square inclusion, non-rectangle counterexamples, preservation of right angles under rotation, and reproducible question generation.
- Local Chromium verified the unit link, direct URLs, keyboard, emulated touch, rotation and classification, guided retry, independent feedback in Review, restart, reload and Back. English and Bangla passed in both themes at widths of 360, 390, 768 and 1,440 pixels. The map and lesson requested no game engine, Three.js or unrelated lesson, and instrumentation observed no local XP or legacy progress writes.
- Hosted visual acceptance, physical-device and manual screen-reader checks remain pending.

## Performance

Production builds used the same Cloud workspace and lockfile. Gzip sums per file at level 6 with a zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 722,122 | 722,423 | 201,253 | 201,331 |
| Total production output | 7,864,874 | 7,874,961 | | |
| Shape lesson above the cold map | | 14,930 | | 6,056 |

The initial entry grew by 78 gzip bytes. The lesson-specific lazy chunks account for 3,689 gzip bytes. Output grew from 166 to 168 files.
