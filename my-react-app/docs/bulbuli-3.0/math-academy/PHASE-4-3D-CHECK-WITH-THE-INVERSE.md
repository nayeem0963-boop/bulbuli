# Phase 4.3D — Check with the Inverse

Baseline: `233d7c4231b51099b0f56e81b3ba87b3c381b4cf`, after owner acceptance of Make a Ten.

Open **Addition and Subtraction** in Math Academy and select **Start Check with the Inverse**, or visit `/math?lesson=check-with-the-inverse`.

## Lesson

- Discover pairs `27 + 5 = 32` with `32 − 5 = 27`. Understand lets learners make and undo an addition or subtraction using a live tens-and-ones model.
- Guided practice includes one addition story and one subtraction story. Learners choose an operation, calculate the result and choose the inverse. Feedback addresses the first part that needs another try. Review keeps the first response for accurate scoring.
- Four generated stories mix the two operations in independent practice. Feedback waits until Review, which shows each actual response and both equations. Restart clears the attempt. The shared tab-local journey records visits and review completion as it does for earlier lessons.
- The new lazy lesson and question model live in `src/catalog/check-inverse/`. Lesson routing, the unit and the resume sequence reuse the existing curriculum. The model uses English and Bangla labels, standard numerals and shared base-ten SVGs. Exchanges across hundreds remain outside the lesson.

## Discovery Corner retirement

Discovery Corner, Sky Explorer and World Explorer 3D were removed from the public homepage, subject navigation, game registry, catalog and sitemap. The old subject URL returns to the homepage. Old game links use the existing unavailable-game page. The Adventure Run Letter Hop mode remains reachable from its own card. Historical save and XP identifiers, award behavior and isolated reviewer source were preserved.

## Validation

- Full suite: 749 passed, 0 failed and one existing U1–U7 TODO. Lint, production build, production import isolation and whitespace checks passed.
- Local Chromium verified direct URLs, map launch, Back, both inverse examples, guided retries, deferred scoring, restart, keyboard and emulated touch. English and Bangla passed in light and dark themes at 1440×900, 768×1024, 390×844 and 360×740.
- Chromium also verified the four homepage subjects and legacy route fallbacks. The Math map and inverse lesson requested no math game engine or Three.js. Account XP and legacy progress writes were absent. No physical-device or manual screen-reader verification was performed. Hosted visual acceptance remains pending.

## Performance

Production builds on the same Cloud machine and lockfile. Gzip figures sum per-file gzip at level 6 with zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 729,484 | 720,342 | 202,975 | 200,779 |
| All JS and CSS output | 4,064,979 | 3,813,779 | 1,189,018 | 1,103,287 |
| Total production output | 8,083,900 | 7,832,359 | | |
| Inverse lesson above the cold map | | 19,843 | | 7,894 |

The arcade entry shrank by 2,196 gzip bytes. Total output fell from 167 to 159 files. The inverse lesson's own JS and CSS account for 3,593 gzip bytes of its cold-route increase.
