# Bulbuli Platform — Phase 5.5B Migration Repair Plan

## Status and scope

This is a read-only migration audit. No SQL/source migration was edited, no Supabase project was linked or contacted, and no database operation was run. The production migration history cannot be verified from repository evidence, so this report does not assume which migrations have already run there.

The repository inventory is the seven timestamped files under `supabase/migrations/`. The setup audit in [Phase 5.5A](PHASE-5.5A-TEST-PROJECT-SETUP.md) records that `supabase/config.toml`, seed scripts, roles scripts, and a `supabase/schemas/` directory are absent. The repository contains no schema dump or separate baseline in that inventory. The tracked frontend `.env` points at an unverified remote project; it was not read or used for this audit.

## Migration inventory and dependency map

| Timestamp/file | Objects created or changed | Dependencies and ordering |
|---|---|---|
| `20261024000000_increment_score.sql` | Adds `profiles.total_score`; creates/replaces `increment_score(integer)` as `SECURITY DEFINER`, `search_path=public`; revokes public/anon execution and grants authenticated execution. No table, index, trigger, policy, or extension is created. | **Requires `public.profiles` to exist first**, and function execution uses `auth.uid()`. Its header explicitly assumes the profile table. It is not independent of the next migration. |
| `20261025000000_profiles_and_xp.sql` | Creates `level_for_xp(integer)`; creates `profiles` with identity/profile/XP/stats columns, checks, and generated `level`; creates `touch_updated_at()` and `profiles_touch_updated_at`; creates `handle_new_user()` and an `auth.users` insert trigger; backfills profiles; creates `xp_events` and `xp_events_user_created_idx`; enables RLS and creates profile/XP policies and grants; creates `award_xp(text,integer,uuid)`. Includes a conditional grant for `profiles.total_score` when that column exists. | Requires Supabase `auth.users` and `auth.uid()`. It is the migration that first creates `profiles` and `xp_events`. The conditional `total_score` grant indicates the intended historical order expected migration 1 to have run before it. |
| `20261026000000_favorites_feedback_events.sql` | Creates `favorite_games` and `game_feedback`, `game_events`; creates game/time indexes and RLS policies/grants; creates `game_feedback_summary` and `game_funnel_30d` views with `security_invoker=true`. No extension is installed. A pg_cron retention example is commented out and does not execute. | Requires Supabase auth objects for user references/identity. No dependency on `profiles` or another app migration was found. |
| `20261026120000_neon_velocity_leaderboards.sql` | Creates `leaderboards`, adds its gameplay/metadata columns and stored `has_ghost`, creates unique and score-order indexes, a `NOT VALID` plausibility check, `leaderboards_keep_best()` and its before-update trigger, RLS/policies/grants. | Requires `auth.users`/`auth.uid()`. No `profiles` or other app-migration dependency was found. |
| `20261028000000_badges.sql` | Adds `profiles.unlocked_badges` and an array check; creates `try_timestamptz(text)` and `record_badges(jsonb)` (`SECURITY DEFINER`, `search_path=public`), with authenticated-only execution. | Explicitly requires migration `20261025000000_profiles_and_xp.sql`; uses `profiles.created_at` and the profile row. |
| `20261030000000_certificates.sql` | Creates/populates `certificate_badges`; adds `profiles.certificate_name_display` and a check; creates `certificates`, a per-user index, RLS and own-row select policy; creates `random_hex32()`, `issue_certificate`, `verify_certificate`, `set_certificate_privacy`, `set_certificate_public`, and `revoke_certificate`; applies function grants/revokes. No trigger or extension is created. | Explicitly requires the profiles/XP and badges migrations. Uses `auth.users`, profile XP/stats/badges, `certificate_badges`, and `try_timestamptz`. `gen_random_uuid()` is assumed available as a PostgreSQL built-in; no `CREATE EXTENSION` appears. |
| `20261128000000_key_quest_speed_xp_cap.sql` | Creates `key_quest_round_awards` and index; adds round/event and chunk identity columns, check and partial unique index to `xp_events`; RLS and direct-access revocations; creates/replaces `award_key_quest_round(...)`; replaces generic `award_xp(...)` with a legitimate-game restriction; sets both functions' owner to `postgres` and grants authenticated execution. | Requires `profiles` and its generated `level`, `xp_events`, `level_for_xp` indirectly through profile definition, Supabase `auth.uid()`/`auth.users`, and the existing XP schema from migration 2. Must run after migration 2; otherwise migration 2 later recreates the generic `award_xp()` and removes the Key Quest restriction. |

### Dependency order

```text
Supabase platform auth schema (auth.users, auth.uid())
├── profiles/XP migration (20261025000000)
│   ├── badges (20261028000000)
│   │   └── certificates (20261030000000)
│   └── Key Quest XP cap (20261128000000)
├── favorites/feedback/events (20261026000000) [auth only]
└── leaderboards (20261026120000) [auth only]

profiles must exist before increment_score (20261024000000)
```

Migration 1 contains a meaningful score feature, not just an unrelated counter operation: it adds `total_score` and exposes the authenticated `increment_score` endpoint. Its operations are independently guarded/replaced in places (`ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, grants), but those idempotency properties do not fix the missing-table failure.

## Exact cause of the fresh-install failure

Supabase applies pending migration files in timestamp order. In an empty project, migration `20261024000000_increment_score.sql` reaches `ALTER TABLE public.profiles ...` before any repository migration creates `public.profiles`. The table is created only in `20261025000000_profiles_and_xp.sql`, so the first migration fails unless some untracked/pre-existing baseline has already created the app table. No such baseline or schema dump was found in the repository inventory.

The inversion appears intentional in one respect: migration 2 has a conditional grant for `total_score`, indicating it expects migration 1's column to exist. Moving migration 1 after migration 2 without preserving that permission behavior can subtly change score write access. `increment_score` itself is `SECURITY DEFINER`; preserve the existing function grants and column permission contract as well as the schema.

## Existing production compatibility

Whether migration 1 or any other migration has already been applied to Bulbuli production is **not verifiable from repository evidence**. There is no captured `supabase_migrations.schema_migrations` output, production schema dump, migration status file, or linked project metadata. The prior setup audit also found no usable Supabase CLI connection and deliberately did not contact any project. An app `.env` URL is not evidence of applied migration history and was not used to infer it.

Supabase records migration versions in `supabase_migrations.schema_migrations`; deployment compares local migration files with that history. A remote version that was applied under the old filename can become an orphaned history entry if the file is renamed or removed. Supabase documents migration repair as a change to migration history, not a change to SQL, so it is not a substitute for carefully reconciling actual state. See [Supabase migration deployment](https://supabase.com/docs/guides/deployment/database-migrations) and [CLI migration repair](https://supabase.com/docs/reference/cli/supabase-migration-repair).

| Repair option | Fresh empty database | Existing production behavior | History/checksum and duplicate risks |
|---|---|---|---|
| **1. Change migration 1 timestamp so it follows migration 2** | Resolves the missing-table error, but migration 2's conditional `total_score` grant runs before the column exists. A later grant/correction would still be needed to preserve behavior. | If the old version was applied, renaming/removing it changes the local version set while production retains the old version. If not applied, production may now apply it later in history. Neither case can be chosen safely without a history check. | Supabase primarily identifies applied migrations by version, not by a content checksum contract. Renaming changes version identity; retaining both old and new versions risks replaying score operations, even if currently mostly idempotent. Not recommended alone. |
| **2. Move score operations into migration 2 or a later migration** | Can be made to work after profiles creation, with the `total_score` grant restored after the column is added. | Rewriting an already-released migration makes repository history differ from the SQL that may have run in production. A new follow-up migration is needed for installations where the old version already ran; old and new paths then need convergence. | Duplicate column/function/grant operations need deliberate guards. Editing released SQL obscures auditability and does not reconcile version history. Not recommended without an explicit historical migration policy. |
| **3. Make migration 1 skip safely if profiles is absent; add a later completion migration** | Migration 1 no-ops, migration 2 creates profiles, and the later migration adds the score feature. | Existing databases whose migration 1 ran keep their result; the later migration must be idempotent and ensure equivalent grants/function definition everywhere. | Requires editing historical SQL and adding new SQL; databases have different intermediate paths. Safer than a blind rename, but adds branching behavior and backfill/grant verification. |
| **4. Add an early, minimal profile prerequisite/baseline migration; keep all seven historical migrations byte-for-byte/version-stable** | A new earlier migration creates only the minimum `profiles` shape required by migration 1 (`id` primary key referencing `auth.users`, plus `created_at` as required by migration 2); migration 1 adds score fields; migration 2 extends the same table and installs the complete profile/XP schema. The conditional grant sees `total_score`. | If production already has profiles, the baseline can be a no-op (`CREATE TABLE IF NOT EXISTS`), while the old migrations remain intact. If production lacks profiles, the baseline prepares the prerequisite before migration 1. This still must be checked against actual production history and schema before deployment. | Preserves historical migration versions/content and avoids changing their recorded identity. An earlier new version may be older than the latest version already applied remotely; current CLI documentation provides `--include-all` to include local migrations missing from remote history even when their timestamps precede the remote latest. Use only after inspecting both histories. Baseline must not silently mask a structurally incompatible existing `profiles` table. **Recommended, subject to approval and preflight.** |
| **5. Create a fresh-install squash/baseline and mark older migrations applied** | Can initialize an empty database if the baseline fully reproduces schema and data setup. | Existing production history must be separately reconciled; marking migrations applied does not execute their SQL. | High risk of omission and history repair mistakes. It replaces, rather than repairs, the incremental chain. No existing dump/baseline supports this now. Not recommended. |

Supabase’s current CLI documentation states `--include-all` includes local migrations absent from remote history even when their versions precede the latest remote migration. It is not a safety check and does not prove an out-of-order migration is semantically safe. See [CLI global flags](https://supabase.com/docs/reference/cli/global-flags) and [migration ordering troubleshooting](https://supabase.com/docs/guides/deployment/branching/troubleshooting).

### Recommendation

Prefer option 4: add a narrowly scoped, early profile prerequisite migration while preserving the seven existing migration files and their versions. It is the least disruptive repair to the released migration history, satisfies migration 1's actual prerequisite, and preserves migration 2's conditional `total_score` permission ordering. This report does not create that migration. Before implementation, review exact existing profile schema and both local/remote migration histories; in particular, verify the behavior of `CREATE TABLE IF NOT EXISTS` against any existing profile table rather than treating that clause as proof of compatibility.

If project policy or the deployed CLI cannot accept the earlier missing migration version safely, pause and use a reviewed forward-only convergence migration plan. Do not rename migration 1 or mark it applied/unapplied merely to make an empty database push succeed.

## Key Quest prerequisites and `postgres` ownership

The Key Quest migration requires the following objects to exist before it runs:

- `public.profiles`, including `id`, `xp`, `activities_completed`, `stats`, generated `level`, and the `level_for_xp(integer)` function used by that generated column.
- `public.xp_events`, its user/game/amount/event identity columns, and existing XP update semantics.
- `public.award_xp(text, integer, uuid)` from the profile/XP migration, because the Key Quest migration replaces it with its restricted generic endpoint.
- Supabase `auth.users` and `auth.uid()` for foreign keys and authenticated-user identity.
- The PostgreSQL built-in `gen_random_uuid()` used for UUID generation; the repository does not create an extension for it.

The Key Quest SQL explicitly transfers ownership of `award_key_quest_round` and `award_xp` to role `postgres`. Source review confirms this is requested by the migration, but compatibility with the **intended remote deployment role is not verifiable from repository evidence**. The prior Phase 5.5A setup found no local Supabase CLI/connection and did not query role membership. PostgreSQL generally requires the executing role to own the function (or be sufficiently privileged) and the new owner to be able to own it; actual Supabase push execution role must be verified through official/current project tooling or a disposable local database before deployment. Do not remove the ownership statements based only on assumption.

## Reproducible fresh-install strategy

After approval of a repair (none is applied in this phase):

1. Add and review the early prerequisite migration described above, retaining all existing migration files unchanged. Add a structural assertion/check so it fails visibly if an existing `profiles` table lacks expected required columns/constraints rather than quietly claiming the baseline repaired it.
2. Establish a disposable local Supabase database/configuration in a separate approved setup task. Confirm migration history is empty and ensure the Supabase platform auth schema is provisioned; do not point frontend `.env` values at the test database or production endpoint.
3. Apply the complete migration set locally in timestamp order, including the prerequisite, using the supported local migration workflow. Confirm all seven existing migrations execute in order and inspect the resulting schema, function owners/grants, RLS, triggers and generated columns.
4. Run application SQL integration checks against that disposable local database. Include creation of a test auth user, score increment, generic and typed XP awards, duplicate/retry and concurrent-round behavior, plus checks that the final Key Quest override remains installed after all migrations.
5. Only in a later approved deployment phase, inspect the intended test project's exact reference and migration history, then apply to that isolated test project. Never infer production state from the frontend `.env`, and do not use `db reset`/`db push` on production as part of initialization.

No remote initialization command is recommended or run here. The repository currently lacks `supabase/config.toml`, so a local CLI workflow must first be intentionally set up. Supabase migration docs describe migrations as timestamp-ordered files tracked in the database; future remote rollout must account for already-applied versions and the new earlier prerequisite version explicitly.

## Deployment risks and rollback considerations

- **Unknown existing history:** production applied versions are unknown. Obtain a read-only migration list and schema inspection for each intended target in a separately approved phase before planning deployment.
- **Out-of-order version:** an early prerequisite may be older than remote latest. `--include-all` can include it, but it can also apply other missing old migrations; review the exact pending list and target identity before any write.
- **Baseline masking:** `CREATE TABLE IF NOT EXISTS` will not repair an incompatible existing relation. Validate required columns, constraints, owner, RLS, and policies before using the baseline on a database with a preexisting `profiles` table.
- **Permissions:** preserve the `total_score` column grant, `increment_score` function ACLs, and the final Key Quest `award_xp` override. Verify function owner transfer in the actual disposable environment.
- **Data effects:** migration 2 backfills profiles and normalizes usernames; certificates inserts/upserts reference data; migration 7 alters XP award functions. These are not equivalent to a pure schema-only migration and require specific review.
- **Rollback:** migration application is transactional per SQL migration in PostgreSQL, so a failing migration should not leave its partial transaction committed. Once successful, do not “roll back” by deleting history rows or dropping tables; use a reviewed forward corrective migration and restore from backup for data loss scenarios. Supabase migration repair only adjusts history and must not be used as a substitute for schema rollback.
- **No verification in this phase:** there was no database to inspect or execute against, no test suite was run, and no migration was applied. PostgreSQL integration/role compatibility remains an explicit prerequisite for deployment.

## Decision gate

The audit recommends an early minimal profile prerequisite migration, preserving the existing migration files, followed by isolated local validation and a separately approved remote test deployment. No schema changes have been made. Stop here pending explicit approval to implement the repair strategy.
