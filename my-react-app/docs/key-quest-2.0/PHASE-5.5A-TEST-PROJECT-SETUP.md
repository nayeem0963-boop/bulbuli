# Key Quest 2.0 — Phase 5.5A Test Project Setup

## Status: safely stopped before linking

No Supabase project was linked or contacted, and no migration or database write was executed. The local CLI is unavailable, the repository has no Supabase project config, and the tracked frontend `.env` points to a different remote Supabase project than the approved test reference. Because that other project cannot be identified as non-production, it was not used or changed.

## Repository and project identity

- Repository root: `C:\Users\nayee\Documents\bulbuli`
- Application directory: `my-react-app`
- Branch: `main`
- Working tree before this report: existing uncommitted Phase 5.4 changes and the prior Phase 5.5 blocked report. They were preserved; nothing was staged or committed.
- Supplied test target: `key-quest-test`, project ref `usxbdwepvupaoscvkixa`, region Tokyo (Northeast Asia), URL `https://usxbdwepvupaoscvkixa.supabase.co`.
- The supplied reference and URL are structurally consistent, but the project name, region, and disposable status could not be independently verified against Supabase because no CLI/account connection is available.
- No linked project metadata was found under this repository's `supabase/` directory. With the CLI absent, the active global CLI link state and remote migration history could not be queried. No claim is made that a production project is or is not linked elsewhere on the machine.

## Environment and CLI

- Supabase CLI: **not installed**; version unavailable.
- `scoop`: not installed/detected. `psql` and Docker are also unavailable.
- Supabase CLI auth: unavailable to inspect or use. No `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_URL`, or `DATABASE_URL` environment variable was set, and no standard user CLI access-token file was detected. No token or database password was requested or printed.
- Official supported Windows installation method that does not alter this repository is Scoop:

  ```powershell
  scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
  scoop install supabase
  ```

  Scoop itself is not installed in the current environment, so these commands were not run. Supabase also supports a project-local npm CLI dependency, but that would change `package.json`/the lockfile and was not done. See the [official Supabase CLI setup guide](https://supabase.com/docs/guides/local-development/cli/getting-started).

- After CLI installation, authenticate locally with `supabase login` using the official CLI flow. Do not paste an access token into chat. Then link only the confirmed test reference with `supabase link --project-ref usxbdwepvupaoscvkixa` and verify the reference before any later deployment phase.

## Local project configuration and environment files

- `supabase/config.toml` is absent. The local `supabase/` directory currently contains only migration SQL files, so the CLI project has not been initialized or linked here.
- A root `.env` file is tracked by Git. Its `VITE_SUPABASE_URL` identifies a remote Supabase host that **does not match** `usxbdwepvupaoscvkixa.supabase.co`; its values were not printed. That endpoint is unverified and may belong to an existing production project, so it must not be used for this phase.
- `.gitignore` contains `*.local`, and no `.env.local` currently exists. A later client-only test setup could use an ignored local override after verifying the linked project, but this phase did not create or edit one.
- No database URL, DB password, service-role key, or CLI token was put into source files, shell history, or Git by this phase.

## Migration inventory and dependencies

The repository has seven SQL migration files, in timestamp order:

1. `20261024000000_increment_score.sql`
2. `20261025000000_profiles_and_xp.sql`
3. `20261026000000_favorites_feedback_events.sql`
4. `20261026120000_neon_velocity_leaderboards.sql`
5. `20261028000000_badges.sql`
6. `20261030000000_certificates.sql`
7. `20261128000000_key_quest_speed_xp_cap.sql`

There is no `supabase/seed.sql`, `supabase/roles.sql`, or `supabase/schemas/` directory, and no seed configuration is present. For an empty project, these are the repository's complete migration files; however, the chronological chain is **not currently self-initializing**:

- `20261024000000_increment_score.sql` starts by altering `public.profiles` (it explicitly says it assumes that table exists).
- `public.profiles` is first created by the following file, `20261025000000_profiles_and_xp.sql`.
- A newly created empty Supabase database does not normally contain this application-specific `public.profiles` table. Therefore a timestamp-ordered push of all seven migrations is expected to stop at the first migration unless a prior, unrecorded baseline created `public.profiles`.
- The later Key Quest migration depends on the profile, XP event table, and `award_xp()` from `20261025000000_profiles_and_xp.sql`; it also depends on Supabase's `auth.uid()` and `auth.users`. Badges depends on profiles, and certificates depends on profiles plus badges.

This dependency inversion needs an approved schema-history correction before applying the full history to a clean project. No historical migration was changed in this setup phase.

## Readiness and next action

- **Project linking:** blocked until the Supabase CLI is installed and authenticated. No project is linked by this phase.
- **Project identity:** the user-supplied test target is recorded, but live identity and non-production status remain unverified.
- **Migration readiness:** not ready for deployment to an empty test database because the first migration assumes `public.profiles` before its creation migration runs. The migration runner's ability to transfer function ownership to `postgres` is also unverified without the CLI/database. The Key Quest migration contains explicit `ALTER FUNCTION ... OWNER TO postgres` statements, so it will require a role that can make that transfer.
- **Future command only (not executed):** after the schema ordering is corrected, the project is initialized and linked, and its identity/history are verified, the current Supabase CLI v3 syntax for applying pending migrations to this exact project is:

  ```powershell
  supabase db push --remote=usxbdwepvupaoscvkixa
  ```

  This command was not run. Supabase documents `--remote=<project-ref>` as the explicit remote target; see the [CLI `db push` reference](https://supabase.com/docs/reference/cli/introduction).

To resume setup, install the CLI locally, authenticate through `supabase login`, and confirm the exact linked reference. The migration-history ordering issue should be resolved in a separately reviewed change before any database deployment. No migration, reset, drop, truncate, schema change, credential change, or commit was made.
