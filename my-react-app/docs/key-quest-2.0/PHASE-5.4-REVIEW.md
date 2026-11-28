# Key Quest 2.0 — Phase 5.4 SQL Migration Security and Consistency Review

## 1. Findings

### Profile level consistency

`profiles.level` is **not maintained by a level-update trigger**. In `supabase/migrations/20261025000000_profiles_and_xp.sql`:

- `public.level_for_xp(integer)` defines the established formula at lines 24–31: `floor(sqrt(max(xp, 0) / 100.0)) + 1`.
- `profiles.level` is a stored generated column based on `public.level_for_xp(xp)` at line 56. PostgreSQL recalculates the generated value as part of every row update that changes `xp`.
- `profiles_touch_updated_at` is a `BEFORE UPDATE` trigger at lines 75–88. Its function only assigns `NEW.updated_at := now()` (line 80); it does not set `level`.
- The original `award_xp()` also updates `profiles.xp` and returns `p.level` from the updated row at lines 277–299, relying on that generated column.

In the reviewed migration, `award_key_quest_round()` updates the profile with `RETURNING * INTO v_profile` at lines 190–208, then returns `v_profile.level` at lines 209–210. The generated column is recalculated before `RETURNING`, so the RPC returns the current level after the XP addition. No new level formula or profile trigger is needed.

### Generic XP endpoint bypass

The original `award_xp()` validated only the lowercase ID format and amount (20261025000000 migration, lines 260–265). The Phase 5.3 replacement blocked only the exact string `key-quest`, so IDs such as `key-quest-speed`, `key-quest-legacy`, and arbitrary aliases could award through the uncapped generic path.

Caller audit found these generic award IDs:

- All registered arcade IDs in `src/games/registry.js`, except `key-quest`, which now uses the typed RPC.
- `sky-runner` and `world-explorer` from the live learning store (`src/learning/store/transactions.js:22–23`). Both are already registered.
- `guest-play` from guest XP carry-over (`src/lib/xp.js:296`).
- `math-hero` from `useGameProgress.saveMathHeroProgress()` (`src/hooks/useGameProgress.js:199`). It is registered.

All audited non-Key-Quest game IDs remain in the allowlist. `src/games/README.md`'s `daily-challenge` is an example, not a current caller; it now says the ID must be explicitly added to the migration allowlist before release. The stale `memory-match` example in the `xp.js` comment was changed to a live ID.

### XP event identity and reconciliation

Previously, the stable round ID existed only in `key_quest_round_awards`; its XP chunks used unrelated random `xp_events.id` values. This did not cause duplicate awards because both inserts and the profile update share one transaction, and the round table is the idempotency authority. It did make a chunk difficult to reconcile to its source round from `xp_events` alone.

The migration now adds nullable `key_quest_round_event_id` and `key_quest_chunk_index` columns plus a unique partial index on that pair (lines 24–50). Each Key Quest chunk records the stable round ID and zero-based chunk index while keeping a random `xp_events.id` (lines 177–190). This avoids deriving UUIDs that could collide with the global XP event primary key. Existing XP events retain null metadata and are not rewritten or deleted.

## 2. Corrective changes

`supabase/migrations/20261128000000_key_quest_speed_xp_cap.sql` now:

- Explicitly assigns both `SECURITY DEFINER` RPCs to the Supabase `postgres` role (lines 218 and 306); revokes execution from `PUBLIC` and `anon`; and grants execution only to `authenticated` (lines 219–220 and 307–308).
- Uses `search_path = pg_catalog, public, pg_temp` for each RPC (lines 73 and 238); application tables and `auth.uid()` are schema-qualified.
- Revokes direct access to the round award table from `PUBLIC`, `anon`, `authenticated`, and `service_role` (line 53). The existing `xp_events` table remains under its existing RLS and table grants from the profiles/XP migration.
- Replaces exact-ID blocking with an explicit allowlist of every currently registered non-Key-Quest game plus `guest-play` (lines 249–269). As a result, `key-quest`, `key-quest-speed`, `key-quest-legacy`, `keyquest-speed`, and every other unlisted alias are rejected. New generic game IDs must be added as part of their release.
- Keeps the existing generic XP amount range and profile XP/stats update behavior. A static regression test compares its profile update block with the original migration after whitespace normalization.
- Records round/chunk linkage without changing the existing UUID primary-key convention for `xp_events`.
- Skips `xp_events` inserts and profile updates for a zero-total-XP round. It stores the idempotent round result, returns the locked current profile values, and does not change profile timestamps, XP, stats, or activity counts. Positive awards still use chunks up to 500 XP and increment activity/plays once per chunk, preserving the prior split-award behavior.

The approved reward rules are unchanged: character XP is untouched, Speed bonus XP remains capped at 15 per UTC day, the UTC day is calculated after acquiring the account profile lock, and only Speed mode uses the cap. Home Row and Word Adventure retain their full star bonus; stars remain computed and returned even after the Speed bonus allowance is exhausted. Guest awards remain local and best-effort.

## 3. Security and SQL behavior review

- **Ownership:** the migration explicitly transfers both RPCs to `postgres`. This makes the intended `SECURITY DEFINER` execution role explicit. Apply the migration with a Supabase migration role permitted to transfer ownership to `postgres` (the normal Supabase migration role). Verify the deployed owner before release using the query below.
- **RLS/grants:** the round ledger has RLS enabled and no direct table grants; the RPC owner performs writes. `xp_events` keeps its existing RLS and select/write grants. The migration only adds nullable audit columns and a unique partial index.
- **Authentication:** each definer RPC requires `auth.uid()` and raises SQLSTATE `28000` when absent. `award_xp()` rejects every ID outside the audited allowlist.
- **Lock/cap:** `award_key_quest_round()` locks the caller's `profiles` row before computing the current UTC date and summing that day's Speed bonus (`...sql:114–147`). Concurrent requests for one user serialize on the same row; no two Speed calls can spend the same remaining allowance.
- **Idempotency/collision:** the round UUID is primary in `key_quest_round_awards`; same-account, same-payload retries return the saved result. Reuse by a different user or with different payload is rejected. `xp_events.id` stays random; the round ID plus chunk index provides reconciliation. A rare random primary-key collision aborts the function statement, so the round insert, XP rows, and profile changes roll back together.
- **Atomicity:** PostgreSQL executes the RPC statement transactionally. A failure during XP chunk insertion or profile update rolls back the round ledger insert and all other writes in the call.
- **Counters:** a positive award split into N XP event chunks adds N to `activities_completed` and Key Quest `stats.plays`, matching the old client splitting awards at 500. A zero award adds neither.
- **Remaining trust boundary:** submitted typing metrics and mode still originate from the client. Allowlisting closes aliases and the generic endpoint cannot award Key Quest under another arbitrary ID, but the server cannot attest that a malicious client actually played the claimed UI or typed the claimed characters.

Suggested read-only deployment verification after applying to a test project:

```sql
select p.proname,
       pg_get_userbyid(p.proowner) as owner,
       p.prosecdef as security_definer,
       p.proconfig as function_settings
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('award_key_quest_round', 'award_xp');
```

Both owners should be `postgres`; both functions should be security definers with the constrained search path.

## 4. Tests and live database requirements

The focused command was:

```text
node --test src/games/key-quest/*.test.js src/lib/levels.test.js src/learning/tests/sync.test.js
```

Result: **52 passed, 0 failed**. `npm run lint -- --quiet` also exited successfully.

`src/games/key-quest/server-award-migration.test.js` contains **static migration contract tests**. They inspect SQL text and current source callers for the generated-level behavior, generic allowlist parity, aliases, idempotency, row locking, UTC calculation, round/chunk identity, zero-award behavior, security settings, grants, and unchanged generic profile-update arithmetic. They do **not** execute PostgreSQL and do not prove concurrency at runtime. The existing reward tests cover local Home Row/Word Adventure bonuses and guest UTC-day caps.

No real PostgreSQL integration or concurrent-session test was run. `supabase`, `psql`, and `docker` are not available in this environment. Before production deployment, apply to a disposable Supabase project and verify: migration success and function owners/grants; a retry of one event UUID; two parallel Speed awards competing for the final daily bonus; Home/Words full bonuses; unchanged generic awards for every allowlisted game; and no profile or XP-event change for a zero-XP submission. The migration was **not applied**.

## 5. Final readiness

The static corrections and focused tests are complete. The migration is **ready for a test-database application, but not yet cleared for production deployment** until PostgreSQL accepts it and the live owner/grant/concurrency checks above pass. No migration was applied, and no commit, push, merge, or PR was made.
