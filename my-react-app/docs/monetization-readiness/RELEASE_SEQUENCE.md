# Production migration and release sequence

Every step needs your authorisation, and each needs the one before it. Nothing here has been done.

1. Staging passes `base` then `hardened`, plus the hand checks (`STAGING_SETUP.md`).
2. Owner inputs and legal review complete (`OWNER_INPUTS.md`).
3. Backup of production. Record live function definitions and grants (queries in `DATA-INVENTORY.md`
   section 7) and compare with the repository: the proposals replace some functions.
4. Production database, while the old front end is live: `001`, `002`, `003`, `004`, `005`, `006`, `007`, `008`.
   The old front end keeps working; leaderboard names become generated ones.
5. Your decisions, if taken: `101` XP limits, `102` certificate defaults, `105` existing certificates.
6. Merge and release the front end. The deploy log must say `this build targets: production`.
7. Create the administrator: add the user in Supabase, sign in on the new `/admin` and set up the
   authenticator **first** (it will say the account is not an administrator), then add the id to `admin_users`
   with the guarded statement in `staging-seed.sql`.
8. Check: sign-in, XP, certificate, leaderboard, feedback, `/admin`, no analytics tag.
9. Then `103` (close the leaderboard table) and `104` (turn off the shared admin password). Both stop old
   copies of the app from using those two features.
10. Account deletion: set `VITE_ACCOUNT_DELETION=on` after proving it with a test account.

Rollback: the front end by redeploying the previous Netlify deploy; the database with the matching files in
`rollback/`, newest first. Deleted accounts cannot be restored except from a backup. Leaderboard names replaced by generated ones
cannot be restored either, and restoring certificate name settings skips accounts that changed them since.
