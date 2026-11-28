# Key Quest 2.0 — Phase 5.3 Implementation

## What changed

- Signed-in Key Quest rounds now use a typed, durable XP queue item with a stable UUID. The server computes the round's stars, character XP, and star bonus; duplicate submissions return the original result without awarding it again.
- The new SQL endpoint serializes each account's awards by locking its profile row, totals that account's Speed star bonus for the current UTC date, and grants only the remaining portion of the 15 XP daily allowance. Character XP remains unchanged. Home Row and Word Adventure keep their existing full star bonus.
- The existing generic `award_xp` endpoint now refuses `game_id = 'key-quest'`, closing the old unrestricted Key Quest award route while leaving other game IDs on the existing code path.
- Guests use a localStorage UTC-date ledger as a best-effort cap. The lesson and results UI shows a pending state for signed-in XP and displays the actual server-awarded amount after confirmation. Pending and unavailable messages are localized in English and Bangla.
- The shared XP service persists confirmed signed-in Key Quest XP in device progress idempotently, including when the queued award is flushed after the player has navigated away.

## Files

- `src/games/key-quest/rewards.js` — shared reward calculation and guest UTC-day cap.
- `src/games/key-quest/engine.js` — uses the unchanged character-plus-star formula for estimated round stats.
- `src/games/key-quest/index.jsx` — submits a typed round and displays pending, unavailable, or confirmed XP.
- `src/games/key-quest/text.js` — English and Bangla award status labels.
- `src/lib/xp.js` — stable typed queue, RPC submission, idempotent local progress sync, and actual-award events.
- `src/hooks/useGameProgress.js` — Key Quest-specific account and guest save paths; other games still use the existing generic method.
- `supabase/migrations/20261128000000_key_quest_speed_xp_cap.sql` — award ledger, atomic cap RPC, and generic-endpoint guard.
- `src/games/key-quest/rewards.test.js` and `src/games/key-quest/server-award-migration.test.js` — focused reward and migration contract checks.

The existing `docs/key-quest-2.0/PHASE-5.2-REWARD-AUDIT.md` was left intact.

## Reward and consistency rules

- Character XP is `correct characters`; server code uses the submitted count and does not alter it based on duration.
- Stars are recomputed server-side from correct characters and mistakes using the current thresholds (3 stars at 95% accuracy, 2 at 80%, otherwise 1 when at least one character is correct).
- Star bonus requested is 5 XP per star. For Speed, the server grants at most 15 bonus XP per account per UTC calendar day across all six durations. Stars themselves remain unchanged in the result.
- Home and words modes continue to receive the full 5 XP per star. The daily Speed allowance is not shared with those modes.
- Award idempotency is keyed by the event UUID and the full submitted round payload. Reusing an event UUID with different payload or account is rejected. XP totals, XP event rows, activity counts, and the round ledger update in the same database transaction.
- The migration uses server UTC at RPC execution after acquiring the account lock. An offline signed-in round that reaches the server after midnight is counted on the date it is awarded. Guest dates are calculated from the device's UTC clock at round completion.
- Existing activity counters followed `award_xp`'s 500-XP split behavior, so the typed endpoint also increments those counters for each XP event chunk. The character and star XP amounts are unchanged for non-Speed modes.

## Trust boundary and limitations

The 15 XP cap is enforced atomically for every signed-in RPC submitted with the validated `speed` mode, and the generic endpoint cannot be used to claim Key Quest XP. As in the existing client-scored games, a modified client can still lie about its typing metrics or label a round as `home`/`words`; the server cannot prove what UI was played from a client RPC. Therefore this protects normal signed-in app flows and prevents direct generic-RPC bypass, but it is not anti-cheat attestation against a hostile client. Verifying actual play would require a server-issued mode-bound run protocol and server-verifiable input evidence, beyond this change.

Guest caps are best effort only: localStorage can be cleared or edited and the device clock can be changed. Signed-in caps use the database clock and ledger and persist across browser reloads and devices.

The migration has been added but was not applied to a Supabase project. This environment has no `supabase`, `psql`, or `docker` executable, so live SQL compilation, concurrency testing, and account-to-account testing could not be performed. Apply the migration before deploying the client; until then, the typed RPC will remain queued and retry if the endpoint is absent.

## Verification

- Focused Key Quest and progression tests: **29 passed, 0 failed** (`src/games/key-quest/*.test.js src/lib/levels.test.js`).
- Full `npm test`: **695 tests, 690 passed, 4 failed, 1 TODO**. Failures:
  - `the parser reads maths notation correctly` — existing strict floating-point equality (`0.00047000000000000004` vs `0.00047`).
  - `rainforest bird: built in code...` — existing test expects `src/games/world-explorer/assets/bird_orange.glb` to be absent.
  - `I1: the production build is identical...` — baseline predates the existing Mochi mascot assets/chunks; the production build itself succeeds.
  - `every protected file is byte-identical...` — the manifest flags the required shared XP/progress and Supabase migration changes; it also flags `public/sitemap.xml`, previously documented as a pre-existing mismatch in `PHASE-1-AUDIT.md`.
  - The learning XP rules U1–U7 remains marked TODO; its test was not changed.
- `npm run lint`: **exit 0**, with existing warnings in unrelated application files.
- `npm run build`: **exit 0** (Vite production build completed).
- No test was modified to mask an unrelated failure. The migration contract test checks locking, UTC selection, cap arithmetic, idempotency conflict handling, and the generic endpoint guard; it is not a substitute for a live database test.

## Deployment and next check

Apply `supabase/migrations/20261128000000_key_quest_speed_xp_cap.sql` to the project's Supabase database before releasing the client, then verify two concurrent signed-in Speed submissions near a full allowance and a retry with the same event UUID against that database. No commit, push, or merge was made.
