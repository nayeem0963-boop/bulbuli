# Phase 2.5 — XP Policy Decision Note

## Finding

The repository contains conflicting policy status:

- `src/learning/xpRules.js` keeps `PRODUCT_POLICY` pending for U1–U7.
- `src/learning/tests/xpRules.test.js` has an intentional TODO at line 91 asserting those items must be resolved before release. It is reported as a TODO (not a suite failure); the preceding test confirms that the pending object cannot be used to earn XP.
- `docs/PHASE-2A-DESIGN.md` still calls D4 a hard precondition and lists U1–U7 as unresolved.
- `src/learning/productPolicy.js` defines a separate resolved policy and its comment says the owner approved those values.
- The registered World Explorer route loads `src/games/world-explorer-live/index.jsx`, which passes `APPROVED_PRODUCT_POLICY` to `createLiveAdapter`. Thus the executable route is configured to use the resolved values rather than `PRODUCT_POLICY`. The test suite also checks that this resolved object is accepted by the adapter.

The resolved values are: gate, Quick Check, and station rewards do not replay; gate and Quick Check keys are per band; no cap; 3/7/5 incremental star tiers across bands; report and three-star XP on first filing, with completion XP on the filing that first completes the expedition.

## Current behavior and impact

In the current source tree, the World Explorer route passes the resolved object. The old `PRODUCT_POLICY` pending guard does not control that route. I did not inspect or change any deployed environment, and cannot say which code a live deployment currently runs.

`src/learning/reviewers.js` is empty, so the content gate exposes no shippable World Explorer learning items. That prevents this route from awarding its new learning XP through playable content now. Existing XP flows used by other retained games are separate and were not modified. The discrepancy therefore does not change existing legacy gameplay, but it is a release blocker for the World Explorer learning path and its policy governance.

## Explicit release decision required

The owner must confirm or reject the resolved values above as the production decisions for U1–U7 and reconcile D4 in the design record. If they are not approved, release wiring must remain fail-closed on the pending policy. Do not release World Explorer XP until the executable policy, design status, and release assertion agree.

No rewards, policy objects, adapters, migrations, or database behavior were changed during Phase 2.5 validation.
