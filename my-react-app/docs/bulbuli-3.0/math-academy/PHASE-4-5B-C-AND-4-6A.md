# Phases 4.5B–C and 4.6A — Fraction amounts, decimal place value and clocks

Baseline `6053ef434ca0a92d50e244907397f51744b24645`, after hosted acceptance of the geometry and equal-parts batch.

| Phase | Lesson | Map unit | Direct route |
|---|---|---|---|
| 4.5B | Fractions of Different Wholes | Fractions and Decimals | `/math?lesson=fractions-of-different-wholes` |
| 4.5C | Build a Decimal | Fractions and Decimals | `/math?lesson=build-a-decimal` |
| 4.6A | Read the Clock | Money and Time | `/math?lesson=read-the-clock` |

## Implementation

- **Fractions of Different Wholes** draws both ribbons on one scale. Half of 4 units is shorter than half of 8, while half of 4 and one third of 6 are both 2 units. The workspace changes one ribbon's whole length, and comparison uses integer cross-products.
- **Build a Decimal** shows tenths as rows and hundredths as individual squares. Learners compare 0.40 with 0.04 and see why 0.4 equals 0.40. The model holds exact integer hundredths. The workspace covers 0.00 through 0.99.
- **Read the Clock** moves a short hour hand and long minute hand at their respective rates. Learners move forward and backward in five-minute steps, including across an hour boundary. Minute-by-minute reading, elapsed time and money lessons are outside this batch.
- Lessons use English and Bangla with standard digits, procedural SVG, localized diagram descriptions, guided retries, deferred independent scoring and first-attempt review. They share the visual-choice frame and existing tab-local journey. Game routes, XP behavior and account persistence are unaffected.

## Validation
Full suite: 775 passed, 0 failed and one existing U1–U7 TODO. Lint, production build, bundle isolation and whitespace checks passed.

Model tests cover exact comparisons across different wholes, all 100 decimal grid states and their answer options, and all 144 five-minute positions in a 12-hour cycle. They also verify seeded assessment cases.

Local Chromium exercised the three workspaces, guided retry, deferred independent feedback, restart, keyboard, emulated touch, direct URLs and Back. It checked both languages and themes at widths of 360, 390, 768 and 1,440 pixels. The equal-parts lesson was included as a regression. The Math map and lesson routes requested no game engine or Three.js, and instrumentation observed no local XP or game progress writes. Outbound access denied the attempted hosted Netlify request. Hosted appearance, physical devices and manual screen-reader behavior remain unverified.

## Performance

Same Cloud workspace and dependency lockfile. Gzip sums per file at level 6 with a zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 724,841 | 726,559 | 201,905 | 202,323 |
| Total production output | 7,905,944 | 7,923,261 | | |
| Different Wholes route above cold map | | 15,830 | | 6,894 |
| Decimal route above cold map | | 14,673 | | 6,399 |
| Clock route above cold map | | 14,524 | | 6,369 |

The initial entry grew by 418 gzip bytes. Output grew from 175 to 179 files.
