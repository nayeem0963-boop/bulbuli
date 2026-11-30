# Math Academy — architecture and roadmap

## Learning map and content boundaries

Keep the existing learning catalog as the activity directory. The Math Academy map should introduce skills in prerequisite order and link to existing activity routes as optional practice. Use an explicit mapping from skill ID to catalog entry ID and mode ID, plus an optional existing level reference where the game supports it. Preserve direct links and mode pickers. A suggested level can be described on the map when a game cannot open it directly. Display unavailable lessons as upcoming without counting them as playable.

Use stable skill IDs such as `number.place-value` from [the coverage plan](CURRICULUM-COVERAGE.md). A small source-controlled unit definition can carry a stable unit ID, skill IDs, prerequisite IDs, age guidance, learning objective, interaction and assessment references, content revision, and localized copy. Keep wide curriculum areas and assessable evidence at different granularity. Editorial changes can keep their IDs. A change in the mathematical meaning of an objective needs a new objective ID or an explicit evidence-version rule.

Keep current game state machines, timers, scoring, randomization and storage independent. Use Pro and Pro+ question builders in their own games first. Select reusable examples and diagram contracts from specific templates when building lessons. Consider extracting a pure seeded choice or formatting helper only when a second genuine consumer needs matching behavior, with contract tests for both. A generic round engine would couple existing stars, phase transitions, choices and rewards to future untimed lessons. Keep Math Master's independent verification oracle separate from runtime marking, and keep Hop's movement physics out of the lesson engine. New lessons can use canonical choice IDs, exact integers or normalized rational pairs, explicitly rounded decimals, and unit-tagged values. Test defined tolerances at boundaries and avoid evaluating arbitrary expressions. Normalize Bangla digits and supported minus/separator variants at input boundaries before deterministic validation. Define acceptable equivalent forms and invalid-input feedback per objective.

## Evidence and compatibility

Current saves are scoped by player ID at `bulbuli.tutorial-progress.v1.<encoded playerId>`. The shared hook in `src/hooks/useGameProgress.js` stores `mathHeroProgress`, `games` and `gamification.totalXp` and emits `bulbuli:game-progress`. Classic journey records are separate at `bulbuli.math-hero.records.v1.<encoded playerId>`. Continue to use `math-hero`, `math-hero-pro`, `math-hero-pro-plus`, `math-master`, `shape-hunt` and `bouncy-hop` for their existing save/reward operations. This includes `shape-explorer` being a launch identity while `shape-hunt` is its legacy save key, and `multiplication-hop` being a mode on `bouncy-hop`. Keep all routes, identifiers, badges, XP and leaderboard behavior.

| Signal | Read-only use or future evidence |
|---|---|
| Participation | Show plays, practice runs, saved activity or last play where present. Classic is resumable when a saved run is structurally valid and active. |
| Best score | Show as a personal best with the originating mode. Existing scores can contain streak, motor, speed and hint effects. |
| Accuracy | A correct/attempted ratio belongs to a specific set and mode. Pro per-level best correct out of ten and Math Master best accuracy may be shown as historical activity statistics. |
| Fluency | Measure unaided speed and accuracy on comparable items over multiple attempts. Keep timing optional and report it separately from conceptual evidence. |
| Lesson completion | Track the required instructional steps visited or completed for a specific content revision. |
| Mastery | Require independent evidence with novel items across representations and at least one delayed check. Track the evidence rule version and distinguish unknown, developing and demonstrated. XP, stars, play counts and a single best score cannot supply this result. |

Reuse the reported Phase 3.2 read-only adapter when the source is available and verified. Read the current player's key and subscribe to existing events with cleanup. Treat missing, malformed, legacy and partial records as unknown or omit their metrics. Do not initialize or migrate the game record by reading it. No adapter should import a save or XP writer. Legacy metrics can support a resumable activity or a gentle practice suggestion. They cannot place a learner into a mastery band automatically.

For future design, model evidence logically as learner scope, skill and objective IDs, unit and content revision, stable item or template/version and seed identity, attempt/session ID, response outcome, representation, hints, timing when relevant, and completion time. This is a contract proposal only. Keep a deduplicated evidence record before deriving mastery so retry and replay cannot count twice. Avoid collecting free responses or detailed telemetry unless there is a defined educational and privacy need. Start recommendations from self-selected entry and prerequisite readiness; add a short untimed diagnostic with accessible alternatives, an option to skip, and an explanation of what a recommendation used. Under sparse, stale or mixed evidence, suggest a check or a unit choice. Calibrate mastery thresholds with educators and pilot results before publication. Storage location, retention and synchronization require a separate decision. No storage implementation, schema migration, XP policy change or Supabase project is part of Phase 4.0.

## Mobile visuals and bilingual quality

Use SVG or HTML controls for focused manipulation. Pair direct gestures with large keyboard/touch controls and announce state through accessible labels and short live updates. Keep a textual/table representation for visuals, meaningful focus order, visible focus, sufficient contrast and an untimed path. Use color alongside patterns or text. Respect reduced motion. Keep asset requests and bundle changes measurable on narrow screens and low-power devices.

| Representation | Proposed interaction |
|---|---|
| SVG number line | Step, jump and compare quantities with an accessible numeric control and spoken endpoint. |
| Counting objects and place-value blocks | Select and count, then group and trade ones/tens using buttons. Use a small CSS/SVG set. |
| Fraction bars and circles | Partition the same whole, shade parts and compare equivalent lengths; offer a textual numerator/denominator equivalent. |
| Multiplication arrays | Change rows and columns independently, rotate or transpose, then match an equation. |
| Interactive shapes and ruler | Rotate, resize or classify shapes. Use a defined ruler scale and a nonzero-start case, with accessible increment buttons. |
| Clocks | Move an hour/minute hand or step by set increments and cross hours; expose the clock reading in text. |
| Charts and graphs | Use SVG plots with visible axes plus an HTML data table and keyboard selection. |
| CSS and Canvas | Use brief CSS feedback and reserve Canvas for a proven volume or performance need with DOM equivalents. |

Keep the core map and Number World free of mandatory WebGL and large media. Existing 3D games remain linked practice. Prefer procedural visuals and avoid new GLB assets, large images, videos or dependencies.

The source audit identifies the English-only Math Master bank, localized Pro/Pro+ templates, and inconsistent numeral display and acceptance between activities. Define paired editorial fields for title, objective, prompt, choices where textual, hints, worked steps, corrective feedback, diagram text, accessible names and spoken math labels. Keep canonical answer values, mathematical tokens, units and currency amounts structured separately. Use locale-aware display with explicit rules for Bangla digits, decimal/group separators, variables, ratios, time, currency and superscripts. Round-trip both numeral sets through supported inputs. Mark fallback language and verify mixed-script rendering. Review terms such as place value, regrouping, remainder, symmetry, rate, denominator and mean in a shared bilingual glossary. Localize problem settings and denominations with educator review, preserving the mathematical demand. Review circle and inclusive shape conventions, common misconceptions, scenario readability, answer uniqueness, distractor intent, ambiguity and equivalent forms. Use native Bangla and elementary mathematics review, screen-reader and keyboard testing, and mobile text wrapping. Work through authored units in priority order. Wholesale translation of the fixed bank is outside this phase.

## Implementation sequence

| Phase | Dependencies and reuse | Scope and acceptance | Tests and main risks |
|---|---|---|---|
| 4.1 — Learning map | Owner approval and Phase 3.2 branch handoff. Reuse catalog, existing tiles and read-only dashboard pattern. | Ship the prerequisite map and activity cross-links with localized entry guidance. Preserve four existing Math cards, route IDs and safe resume. Planned units remain distinguishable from available play. | Route, link, bilingual, DAG/reference integrity, legacy and malformed record, player switch and no-write tests. Hosted touch and keyboard acceptance. Guard stale progress and accidental launch/reward changes. |
| 4.2 — Number World | 4.1 map and stable curriculum IDs. | Delivered four bilingual lessons and Number World Challenge. Final technical validation covers counting and zero, place value through 999 and exchanges, comparison and ordering, number lines, and constant-step patterns. | Session-only assessment and feedback. Standard 0–9 digits in both languages. Hosted owner acceptance, physical-device testing and manual screen-reader review remain pending. |
| 4.3 — Arithmetic and multiplication | 4.2. Reuse Pro levels 1–3 and optional Classic and Hop links. | Teach regrouping, inverse relationships, arrays, division models and contextual remainders. Keep fluency and understanding separate. | Seeded item correctness, unique distractors and inverse checks; exercise no-timer and alternate-input paths and verify legacy XP. Guard conflation of table recall and conceptual evidence. |
| 4.4 — Geometry and measurement | 4.1 map and arithmetic foundations for area. Reuse Shape Explorer motifs, Pro+ geometry and advanced Math Master figures. | Rotate and classify diverse shapes. Teach ruler use, units, perimeter and area with procedural SVG. | Classroom convention review, nonzero ruler starts, unequal-area equal-perimeter cases, keyboard and label tests. Guard prototype-only examples and visually misleading scales. |
| 4.5 — Fractions and decimals | 4.2–4.3 grouping and place value. Reuse Pro fraction views and Pro+ conversion examples. | Teach equal wholes, equivalence, comparisons and decimal place value in multiple representations. | Equivalent-fraction and whole-size cases, decimal parsing/tolerance and independent transfer. Guard unequal partitions, diagram drift and binary rounding. |
| 4.6 — Applied mathematics and algebra | Core operations and fractions. Reuse Pro+ applied/equation templates and selected Math Master questions as advanced practice after language review. | Money, clocks, ratio, percent, rate, patterns, equalities and charts. Ship everyday contexts before combined challenges. | Review currency/time scenarios, balanced moves, nonproportional counterexamples and chart data, axes and accessible table equivalence. Guard reading load and mislabeled units. |
| 4.7 — Diagnostics and mastery | Validated objectives, educator-approved evidence thresholds and an approved privacy/storage decision. Reuse authored independent items with distinct variants. | Provide opt-in recommendations and evidence summaries, robust with sparse data and separable from XP. | Replay/deduplication, player isolation, repeated sessions, delayed evidence and recommendations with missing data. Pilot placement to avoid false confidence. |
| 4.8 — Final validation | Prior phase signoffs. Reuse existing tests and review build. | Verify bilingual units, mobile and assistive paths, performance budgets, legacy IDs/records and unaffected disciplines. Record educator and hosted owner acceptance. | Test production/review builds, lint, full suite with known TODO distinguished, regression fixtures, viewport and asset measurements. Guard unverified claims of readiness. |

## Number World handoff

[Phase 4.2F final validation](PHASE-4-2F-FINAL-VALIDATION.md) records the completed Number World scope, remaining curriculum gaps, and route and performance checks. Session results describe the current attempt. Mastery remains a separate Phase 4.7 decision based on multiple independent demonstrations of accuracy and understanding.

After hosted Number World acceptance, start Phase 4.3 under `arithmetic.add-subtract` with a bilingual joining and take-away lesson. Use small collections to connect an action, its result and the matching equation. Use the existing base-ten blocks for the later transition to exchanging one ten for ten ones. Check whether learners can explain why exchanging preserves the quantity before introducing regrouping practice. Keep existing Pro and Classic launch links and reward behavior in place. Multiplication arrays and division follow the addition and subtraction foundation.

## Decisions for owner approval

1. Approve the prerequisite map, approximate entry bands and Phase 4.1 scope, including each launchable versus planned link.
2. Supply or publish the Phase 3.2 source for integration and complete its hosted dashboard acceptance before shipping the new map.
3. Approve a bilingual reviewer, Bangla numeral/currency and geometry conventions, and the first Number World objectives.
4. Approve a mastery evidence rubric and pilot, including retention and account-sync choices, before Phase 4.7. Existing XP policy stays separate.
5. Agree on supported device and accessibility checks and measurable performance budgets before units ship.
