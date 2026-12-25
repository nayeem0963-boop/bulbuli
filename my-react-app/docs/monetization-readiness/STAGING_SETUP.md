# Staging Supabase setup (owner steps)

**Needs your approval first.** A free project is enough for these tests: Supabase's Free plan allows two active
projects per account and pauses one after about a week of little activity. Limits change, so check
[the pricing page](https://supabase.com/pricing). If both free slots are used, stop rather than upgrade.

The SQL under `supabase/proposed/` and the test scripts under `scripts/db-test/` are **in the private archive
only**. Unpack it over `my-react-app/` in your own clone; do not commit it.

## 1. Project
- Name `bulbuli-staging`, new database password used nowhere else, region near the production one.
- Copy the Project URL and the **publishable** key. Never put the secret/service-role key in any file, form or chat.
- No data from production, ever.

## 2. Database, in order (SQL editor, one file at a time)
1. `supabase/migrations/20261023000000_profiles_prerequisite.sql`
2. `supabase/migrations/20261024000000_increment_score.sql`
3. `supabase/migrations/20261025000000_profiles_and_xp.sql`
4. `supabase/migrations/20261026000000_favorites_feedback_events.sql`
5. `supabase/migrations/20261026120000_neon_velocity_leaderboards.sql`
6. `supabase/migrations/20261028000000_badges.sql`
7. `supabase/migrations/20261030000000_certificates.sql`
8. `supabase/migrations/20261128000000_key_quest_speed_xp_cap.sql`
9. `supabase/manual/user-feedback.sql`

## 3. Authentication settings
- Email provider on. "Confirm email" may stay on; create test users as auto-confirmed.
- Multi-factor: TOTP enabled.
- URL configuration → redirect URLs: `https://deploy-preview-6--brilliant-liger-01aeac.netlify.app/auth/callback`.
- Google sign-in on previews needs a separate Google OAuth client; skip it for these tests.

## 4. Synthetic users
Authentication → Users → Add user (auto-confirm): `a@example.test`, `b@example.test`, `c@example.test`,
`admin@example.test`, one made-up password. These and the rows the tests write are the only seed data.

## 5. Tests
Run from `my-react-app/` after `npm ci`.

Before hardening:
```
STAGING_SUPABASE_URL=... STAGING_SUPABASE_ANON_KEY=... STAGING_PASSWORD=... node scripts/db-test/staging.mjs base
```
Then apply `supabase/proposed/001` to `008` in order, run `scripts/db-test/staging-seed.sql`, recreate
`c@example.test` if it was removed, wait 10 minutes (rate windows) and run again with `hardened`.
To test the XP limits, apply `owner-decision/101` and add `STAGING_XP_LIMITS=1`.
Rollback check: run the matching files in `rollback/` in reverse order, then `base` again.
The runner refuses the production project. Keep the authenticator secret it prints private.

## 6. Netlify previews
Environment variables, scoped to **Deploy Previews and Branch deploys only**:

| Variable | Value |
|---|---|
| `VITE_STAGING_SUPABASE_URL` | staging Project URL |
| `VITE_STAGING_SUPABASE_ANON_KEY` | staging publishable key |
| `VITE_ACCOUNT_DELETION` | `on`, only after the `hardened` run passes |

Leave production variables as they are. Redeploy; the log must say `this build targets: staging`.
"Production" is identified from the committed `.env`; if Netlify's production settings point at a different
project, say so before using staging. Without these variables previews run with accounts off.

## 7. By hand, in the preview
Sign up, sign in and out, password reset, earn XP, certificate share on and off, Neon Velocity posting on and
off, `/admin` with the authenticator, delete a test account.
