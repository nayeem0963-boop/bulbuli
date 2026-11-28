# Phase 5.2 — Speed Challenge XP Reward Audit

## Scope and preservation

This is an investigation only. No source code, tests, XP formula, shared XP code, backend function, or database schema was changed. This report is the only file created for this audit.

## Current Speed Challenge reward path

1. `src/games/key-quest/engine.js:272-294` calculates round statistics. Correctly typed characters are `(round.banked ?? 0) + round.position`. Mistakes are tracked separately. Accuracy is `correct / (correct + mistakes)`, rounded to a whole percent. Stars are 3 at 95% accuracy, 2 at 80%, 1 for any non-empty round below 80%, and 0 when nothing was typed.
2. The XP formula at `src/games/key-quest/engine.js:293` is **correctly typed characters + 5 × stars**, or zero for an empty/practice-only round. Thus the star bonus is 0, 5, 10, or 15 XP per completed Speed Challenge, independent of its duration.
3. `src/games/key-quest/index.jsx:90-114` calls `roundStats()` once the round finishes, and, if XP is positive, calls `saveGameResult('key-quest', updater, stats.xp)`. The game result and local XP total are saved in the same local progress update. The updater also saves game records, including duration-specific WPM records, but the XP amount is passed separately.
4. `src/hooks/useGameProgress.js:26-31` keys progress by player ID in browser localStorage. `saveGameResult()` at `src/hooks/useGameProgress.js:214-229` calls `awardXp()` for signed-in users, then increments local `gamification.totalXp` by the same amount. Guest XP stays local because `awardXp()` ignores non-account IDs.
5. For a signed-in player, `src/lib/xp.js:32-33, 83-94, 114-122` batches XP by account and game for 1,200 ms, splits large amounts into server-accepted pieces, and queues each piece with a random UUID and a client `createdAt` timestamp. `flushXp()` at `src/lib/xp.js:128-177` sends each queued piece to Supabase `award_xp()` and retains/retries failed queue entries.
6. `supabase/migrations/20261025000000_profiles_and_xp.sql:158-170` defines the append-only `xp_events` log with a server-defaulted `created_at timestamptz`. The `award_xp()` function at `:237-296` inserts by event UUID, increments account XP only when that insert is new, and limits each call to 1–500 XP. It has no daily cap and does not distinguish Speed Challenge from Home Row Academy or Word Adventure because all three use game ID `key-quest`.

## Duplicate submissions and retries

- Within the current UI, `roundRef` is updated to the finished round before the finish handler is called. The timer callback checks the ref's `finishedAt`; a later timer tick will not finish and award that same in-memory round again. The type handler also ignores a round once `finishedAt` is non-null. This guards the normal timer/key-event race for one live round.
- Choosing **Again** starts a new round and a new completion is intentionally a new XP award. A finished round has no durable round/event ID in Key Quest progress, so there is no semantic server-side deduplication for a repeated finish callback or a replayed client request.
- `award_xp()` retries are idempotent only when the same queued UUID is resent: its primary-key insert means a repeated UUID adds zero XP. A second `saveGameResult()` call creates a new award batch and new UUID(s), which the database correctly treats as new awards. This protects transport retries, not duplicate game submissions.
- The XP queue is persisted in localStorage when available. If queue persistence fails, `src/lib/xp.js:67-79` retains it only in memory for the current page lifetime, so closing the page before a successful send can lose the pending cloud event. The local progress save and the remote award are not one transaction: `saveGameResult()` queues cloud XP before attempting the local save.
- `src/learning/tests/sync.test.js` tests deterministic event IDs and retries for a separate sealed-round learning synchronization path. It is not a test of Key Quest's generic `saveGameResult()` → `awardXp()` path. The SQL UUID behavior above is the applicable generic-path evidence.

## Reward comparison

For comparison, assume a steady **40 WPM**, 100% accuracy, and 3 stars for every challenge. The current WPM definition is 5 correctly typed characters per word per minute, so 40 WPM corresponds to 200 correct characters per minute. Each challenge adds a 15 XP star bonus.

| Practice plan | Correct-character XP | Star bonus | Total XP |
| --- | ---: | ---: | ---: |
| Thirty 1-minute challenges | 6,000 | 450 (30 × 15) | **6,450** |
| Ten 3-minute challenges | 6,000 | 150 (10 × 15) | **6,150** |
| One 30-minute challenge | 6,000 | 15 | **6,015** |

With the same practice time, thirty 1-minute challenges award 435 more XP than one 30-minute challenge, and ten 3-minute challenges award 135 more. The character-based portion is equal under the assumptions; the difference is entirely the per-round star bonus. The exact character totals vary with measured typing performance and accuracy, but the bonus count difference remains for equal star outcomes.

Under the proposed 15 XP per calendar-day star-bonus cap, if all rounds occur within one cap day and each qualifies for 3 stars, all three plans would award 6,000 character XP + at most 15 star-bonus XP = **6,015 XP**. Rounds spanning a day boundary could earn another day's allowance.

## Date boundary and timezone

There is currently **no daily Speed XP cap**, so the current implementation has no daily boundary or timezone behavior to inherit. The queue's client `createdAt` is ISO/UTC text, but the SQL award doesn't use it for a cap. The server writes `xp_events.created_at` and `profiles.last_played_at` using PostgreSQL `now()` as `timestamptz`; that is an absolute timestamp, not an established “day” policy.

The repository does explicitly use UTC calendar dates for the unrelated Neon Velocity Daily course (`src/games/neon-velocity/services/course.js:16-35`). That is precedent, not an XP rule. For a future account-wide cap, a single explicit boundary is needed. **Recommendation:** use the UTC calendar day (00:00:00Z through 23:59:59.999…Z), calculated from the server's timestamp, because it is deterministic across devices and aligns with the app's existing Daily-course convention. Do not use the browser's local date for server entitlement. If the product wants each learner's local calendar day instead, it must define and store an account timezone; otherwise travel, daylight-saving changes, and devices in different zones will produce inconsistent cap days.

## Can the proposal be implemented safely client-side?

**No, not as an account-wide daily cap.** A client-only counter in Key Quest localStorage could persist across reloads on one browser, but it can be cleared, edited, or reset. It is stored separately on each device/browser; `useGameProgress()` does not synchronize game records to the account. A second signed-in device would not see the first device's consumed allowance. Guest state is also only local.

More importantly, local XP is incremented immediately and signed-in XP is later sent as a generic amount. The server has no daily-cap state or Speed bonus component. A modified client can submit a different amount, submit multiple distinct events, or award against the existing `key-quest` game ID; new UUIDs are not duplicates to the database. A local cap could therefore say “15 XP used” while account XP continues to receive star bonuses from another device or another client request. This could cause local and account totals to diverge or let the account exceed the proposed cap.

## Is server-side enforcement necessary?

**Yes, if the cap is meant to be reliable for signed-in accounts across devices.** It must be applied atomically on the server for the authenticated user and the explicitly chosen cap day. The existing generic `award_xp(game_id, amount, event_id)` contract receives one combined number and cannot tell which part is character XP and which part is Speed star bonus. It also cannot identify Speed separately from Home Row or Word Adventure because those modes share `game_id='key-quest'`.

A future design would need a Speed-specific, server-recognizable award path that receives or derives separate character XP and star-bonus XP, applies a per-account/day atomic cap only to the bonus, records a stable award/event identity, and leaves other Key Quest modes unchanged. The existing generic `key-quest` path would also need rules preventing it from bypassing the Speed cap. Since run metrics currently originate in the client, the server contract must explicitly decide what run data it accepts; a client-supplied split alone does not stop a modified client from relabeling bonus as character XP. This audit does not propose or implement a particular schema/RPC change.

For guests, there is no account server to enforce the cap. A local-device cap could be offered as a convenience, but it cannot be represented as tamper-resistant or synchronized. The product should decide whether guest rewards remain local and best-effort or whether guest XP needs an account-backed policy.

## Recommended approach and tests

If the product approves the cap, implement it in a separate, reviewed phase:

1. Confirm the policy: 15 star-bonus XP per UTC day; whether unused allowance carries across challenge durations (recommended: it does not); how guests are handled; and how legacy local/account totals are presented.
2. Keep the current character-based formula and visible star calculation. Have the authoritative award path identify Speed and separate character XP from star bonus so only the bonus is capped. Do not apply this rule to Home Row Academy or Word Adventure.
3. Enforce account aggregation and the cap atomically on the server using server time and stable event IDs. Return the actual bonus awarded so local signed-in XP can reconcile to the account result. Ensure the generic Key Quest award route cannot bypass the Speed rule.
4. Test UTC midnight boundaries, multiple durations sharing one cap, simultaneous awards from two devices, duplicate event retries, repeated distinct challenge submissions, failed/offline queue retry, guest behavior, modified/malformed award payloads, and unchanged Home Row/Word Adventure rewards. Add an integration test that checks local XP and account XP after a capped result.

## Existing test results

Ran:

```text
node --test src/games/key-quest/engine.test.js src/lib/levels.test.js src/learning/tests/sync.test.js src/learning/tests/xpRules.test.js
```

Result: **53 tests, 52 passed, 0 failed, 1 TODO**. The TODO is the existing XP product-policy test at `src/learning/tests/xpRules.test.js:91`, still awaiting resolution of policy items U1–U7. Key Quest tests include the existing reward formula assertion and the one-minute reward test. The sync tests exercise the separate sealed-round event path and should not be interpreted as validating the generic Key Quest cloud award path.
