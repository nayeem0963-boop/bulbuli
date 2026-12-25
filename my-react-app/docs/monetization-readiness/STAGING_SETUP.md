# Staging Supabase setup (owner steps)

## Is the free plan enough?

For these tests, yes. Supabase's published Free plan allows two active projects per account and pauses a
project after about a week with little database activity (un-pause it in the dashboard). Check
[the pricing page](https://supabase.com/pricing) before you start; limits change. It does not give production-grade
backups or load testing. If both free slots are in use, stop: do not upgrade without deciding to pay.

## 1. Create the project
New project, name `bulbuli-staging`, a new database password you do not reuse, any nearby region.
Copy its **Project URL** and **publishable (anon) key**. Never copy the secret/service-role key anywhere.
Never copy data from production.

## 2. Apply the database, in this order (SQL editor, one file at a time)
From `my-react-app/`:

1. `supabase/migrations/20261023000000_profiles_prerequisite.sql`
2. `supabase/migrations/20261024000000_increment_score.sql`
3. `supabase/migrations/20261025000000_profiles_and_xp.sql`
4. `supabase/migrations/20261026000000_favorites_feedback_events.sql`
5. `supabase/migrations/20261026120000_neon_velocity_leaderboards.sql`
6. `supabase/migrations/20261028000000_badges.sql`
7. `supabase/migrations/20261030000000_certificates.sql`
8. `supabase/migrations/20261128000000_key_quest_speed_xp_cap.sql`
9. `supabase/manual/user-feedback.sql`
10. `scripts/db-test/staging-seed.sql` (private archive; a made-up admin password only)

The repository files may differ from what production really has. Differences can only be found by comparing
schemas, which is a separate read-only step you would have to authorise.

## 3. Synthetic users
Authentication → Users → Add user (auto-confirm): `a@example.test`, `b@example.test`, `c@example.test`,
all with one made-up password.

## 4. Test before and after hardening (private archive)
```
STAGING_SUPABASE_URL=... STAGING_SUPABASE_ANON_KEY=... STAGING_PASSWORD=... STAGING_ADMIN_PASSWORD=... \
  node scripts/db-test/staging.mjs base
```
Then apply `supabase/proposed/001` to `006` in order, recreate `c@example.test` if needed, wait 15 minutes
(the admin lock), and run again with `hardened`. The runner refuses the production project.
Do not apply `owner-decision/` files until you have made those decisions.

## 5. Point previews at staging (Netlify)
Site configuration → Environment variables. Set each **only** for Deploy Previews and Branch deploys:

| Variable | Value |
|---|---|
| `VITE_STAGING_SUPABASE_URL` | staging Project URL |
| `VITE_STAGING_SUPABASE_ANON_KEY` | staging publishable key |
| `VITE_ACCOUNT_DELETION` | `on`, only after step 4 passes in hardened mode |

Leave production variables unchanged. "Production" is identified from the committed `.env`; if Netlify's
production settings point at a different project, say so before using staging. Redeploy the preview; its log must say `this build targets: staging`.
Without these variables previews say `none` and run with accounts off. They never fall back to production.

## 6. Sign-in redirects (staging project only)
Authentication → URL configuration: add
`https://deploy-preview-6--brilliant-liger-01aeac.netlify.app/auth/callback`.
Google sign-in on previews also needs a Google OAuth client set up for staging; email sign-in does not.
