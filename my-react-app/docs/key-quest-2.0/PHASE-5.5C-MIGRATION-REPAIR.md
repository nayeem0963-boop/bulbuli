# Bulbuli Platform — Phase 5.5C Migration Prerequisite Repair

## Summary

Added `supabase/migrations/20261023000000_profiles_prerequisite.sql`, a timestamped migration that sorts immediately before the score migration. It creates only the minimal profile columns needed to let migration 1 run and migration 2 extend the same table. An existing profile table is inspected and rejected with a diagnostic if its required structure is incompatible; this migration does not alter an existing table or its data.

No remote Supabase project was contacted and no migration was applied remotely. Local PostgreSQL execution could not be performed because Supabase CLI, Docker, `psql`, and `postgres` are unavailable in this environment.

## Prerequisite schema

For a new application schema, the migration creates:

```sql
public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
)
```

- `id` is the auth user's UUID and sole primary key; migration 1's `increment_score()` updates a profile by `auth.uid()`.
- The foreign key points to `auth.users(id)` and cascades on user deletion, matching the full profile definition in migration 2.
- `created_at` is required because migration 2's full profile definition expects it and migration 2 uses it for profile records.
- Row-level security is enabled on the newly created interim table. No direct grants or policies are added; migration 2 installs its explicit grants and own-row policies.

No XP, username, stats, generated level, trigger, function, index, extension, or application policy is duplicated in the prerequisite migration.

## Existing schema validation and migration interaction

If `public.profiles` already exists, the migration makes no schema or data changes to that relation. It validates that:

- `id` is a non-null UUID with no default, and is the sole primary-key column.
- `id` has a validated single-column foreign key to `auth.users(id)` with `ON DELETE CASCADE` and `ON UPDATE NO ACTION`.
- `created_at` is a non-null `timestamptz` with a `now()` or `CURRENT_TIMESTAMP` default.

If a check fails, it raises an exception naming the incompatible requirement(s). It does not silently replace a key, foreign key, default, or existing column. `auth.users` must exist, as it does in a provisioned Supabase project; otherwise the migration raises a clear prerequisite error.

Migration 1 then adds `total_score` and defines/grants `increment_score()`. Migration 2 uses `CREATE TABLE IF NOT EXISTS` with the same `id` and `created_at` definition, then adds the remaining profile/XP columns, generated `level`, constraints, triggers, XP tables, policies, grants, and `award_xp()`. Its conditional `total_score` update grant still sees the column created by migration 1. The original seven migration files were not edited, renamed, or reordered.

## Historical migration SHA-256 preservation

Hashes were calculated before editing and recalculated after. All seven are identical:

| Historical migration | SHA-256 | Preserved |
|---|---|---|
| `20261024000000_increment_score.sql` | `FA249DF59490346D5C695027F224CEABE6FD6A37968EF4B8B2B50565D23840FD` | Yes |
| `20261025000000_profiles_and_xp.sql` | `3FB2D6EEF393C39AD68079C49444436DF41E6BDBC83F22170F079263CA5CD616` | Yes |
| `20261026000000_favorites_feedback_events.sql` | `756ABDABD007884141E35F33471C0625CEA1EF77CCC342414662C4293275F8E2` | Yes |
| `20261026120000_neon_velocity_leaderboards.sql` | `226AAD3A4C32C6434DA8EEB1C54EA5CBEB382CA121783196D5D080BF51009A56` | Yes |
| `20261028000000_badges.sql` | `00FF53EE341A79363D20CA412FCEEA4D9C02A1F000712A7640BE863361D8CE32` | Yes |
| `20261030000000_certificates.sql` | `9481B43EFD8EDCC084959675192DD29E489B02004D4169DE04752F21EA7B64E3` | Yes |
| `20261128000000_key_quest_speed_xp_cap.sql` | `CEA1FFF0AEB0989FECF87F13560E50BBF196DD8E73172F116BBEB2C37349A25A` | Yes |

## Tests and validation

Static contract tests were added at `src/games/key-quest/migration-prerequisite.test.js`. They verify timestamp order, the minimal definition and RLS posture, existing-table validation checks, absence of destructive/data-update statements, compatibility with migrations 1 and 2, the full eight-file ordering, and that the Key Quest XP override remains last. These tests inspect SQL text; they do not prove PostgreSQL execution.

| Check | Result |
|---|---|
| New static contract tests and existing Key Quest server-award migration tests | Passed: 10/10 |
| Full `npm test` suite (rerun after the build completed) | 699 passed, 4 failed out of 704. Failures were unrelated: `the parser reads maths notation correctly`, `rainforest bird: built in code, no model file and no third-party licence left`, `I1: the production build is identical in file list to the baseline and contains no preview code`, and `every protected file is byte-identical to the pre-Stage-2A-1 manifest`. No unrelated tests were changed. The U1–U7 product-policy test remains a TODO, not a failure. |
| `npm run lint` | Passed with warnings in existing unrelated frontend files; no lint error exit. |
| `npm run build` | Passed. |
| Historical migration hashes | Passed: all seven match their pre-edit SHA-256 values. |
| Local Supabase/PostgreSQL migration execution | Not run: no Supabase CLI, Docker, `psql`, or `postgres`; `supabase/config.toml` is also absent. |

The repository was on branch `main`. Git reported a broadly non-clean working tree with pre-existing modifications, deletions, and untracked content before implementation; that work was left untouched. The new migration, static test, and this report are the only files added for this phase.

## Remaining requirements before deployment

1. Run the eight migrations in timestamp order against a disposable local Supabase/PostgreSQL instance and inspect resulting profile columns, generated level, RLS, grants, triggers, and XP functions.
2. Verify the test database's exact migration history and schema in a separately approved deployment phase. Do not infer production migration history from local files or frontend configuration.
3. Confirm that the intended migration execution role can transfer the two Key Quest functions to `postgres`.
4. Review the out-of-order prerequisite version against each intended remote migration history before any remote apply. This phase did not change or reconcile production history.

## Stop condition

Phase 5.5C implementation and available validation are complete. No remote migration was applied. Wait for approval before Phase 5.5D.
