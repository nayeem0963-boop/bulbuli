# Phase 4 completion batch — Applications, equations, data, probability and models

Baseline `35a6e2a786f89b7f3eb03f21fee2c265ce8ec2e7`, after hosted acceptance of completion orders 1–3.

| Order | Preview route | Change |
|---|---|---|
| 4 | `/math?lesson=percent-off` | Calculate a price increase from the original base. |
| 4 | `/math?lesson=find-the-price-for-one` | Compare cycling speeds in kilometers per hour as a second rate context. |
| 4 | `/math?lesson=how-long-did-it-take` | Compare durations for two schedules crossing an hour boundary. |
| 4 | `/math?lesson=make-the-change` | Add two prices before calculating basket change. |
| 5 | `/math?lesson=balance-both-sides` | Choose inverse moves for an equation, preserve equality, and check by substitution. The guided and independent decks now include two-step equations. |
| 6 | `/math?lesson=read-the-bar-chart` | Enter fruit tallies, choose a zero-based scale large enough for all counts, and test claims against the matching data table. |
| 7 | `/math?lesson=predict-and-draw` | A five-stage lesson compares the predicted chance with the observed fraction for repeated draws with replacement. It includes impossible and certain outcomes. |
| 8 | `/math?lesson=from-rule-to-graph` | Choose a bike rental rule, compare predictions with observed costs, identify the fee and hourly rate, and recognize the four-hour domain limit. |

For the seven extended routes, advance to **Understand** and use the new activity below the original workspace. The new probability lesson lives in **Advanced Problem Solver → Data, Statistics and Reasoning**. All content is in English and Bangla. Existing lesson IDs, game routes, account progress and XP rules are preserved. Everyday transfer, chart construction and contextual modelling are guided workspace activities. Probability and two-step equation solving also appear in scored practice. The scope excludes compound probability, general equation transformations and choosing between multiple models on an independent assessment.

## Validation
Full suite: 796 passed, 0 failed and one existing U1–U7 TODO. Bundle isolation and whitespace checks passed.

Build and lint passed after each of the five sections and after final integration. The changes use JSX, JavaScript and CSS. The app has no separate TypeScript checker configured. Model tests cover inverse moves, boundary and mixed draw outcomes, and matching and limiting a rental rule.

Local Chromium checked the eight routes, keyboard and emulated touch, English and Bangla, light and dark appearance, and widths from 360 to 1,440 pixels. It exercised the new workspace interactions and completed the probability and equation assessments. The lesson paths requested no game engine or Three.js, and instrumentation observed no local XP or legacy progress writes. Hosted acceptance, physical devices and manual screen-reader checks remain pending.

## Performance

Same workspace and lockfile. Gzip sums per file use level 6 and zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 732,433 | 733,135 | 203,990 | 204,196 |
| Total production output | 7,997,565 | 8,018,138 | | |

The initial entry grew by 206 gzip bytes. Output grew from 202 to 205 files. The shared everyday transfer chunk is 2,661 gzip bytes. The probability-specific entry and CSS total 2,191 gzip bytes and load lazily.
