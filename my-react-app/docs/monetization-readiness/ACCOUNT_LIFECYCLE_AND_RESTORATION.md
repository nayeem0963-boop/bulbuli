# Accounts: current state and restoration sequence (2026-12-25)

## What is actually disabled

| Where | Registration and sign-in | Feedback |
|---|---|---|
| Live `bulbuli.org` (`main`, unchanged) | **Still on** | **Still on** |
| Previews and local builds (this branch) | Off unless staging is configured | Off unless staging is configured |

Nothing has been disabled for real users. The known backend weaknesses therefore still apply to the live site.
If you want new risk limited now, two dashboard changes need no code and are yours to decide:
turning off new sign-ups in Supabase Authentication (existing users keep signing in), and closing the public
feedback table to inserts. Neither was done.

## If accounts were off on an existing user's browser (from reading the code; not tested on production)
- Account data on the server is untouched.
- The player appears as a guest; guest learning and games work.
- The saved sign-in and any unsent XP stay in the browser. Sign-in resumes if the saved session is still valid;
  otherwise they sign in again.
- XP earned as a guest is offered to the account at the next sign-in, up to the existing carry-over cap,
  each point once. That rule is unchanged.
- Certificate checks and online leaderboards show as unavailable.

## Restoration or release sequence
1. Staging passes `base`, then `hardened` (`STAGING_SETUP.md`), and the app works against staging by hand.
2. Privacy notice and terms completed with owner inputs and reviewed.
3. Owner authorises a production backup, then the production database changes; apply 001 to 006 and repeat
   read-only checks. Rollback files are in the private archive.
4. Release the front end; confirm the deploy log says `this build targets: production`.
5. Check sign-in with a test account before announcing anything.
6. Turn account deletion on last, after it is proven with a test account.

Each step needs the one before it. Do not switch registration or feedback back on, where it was turned off,
before step 3.
