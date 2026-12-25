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
See `RELEASE_SEQUENCE.md`. Where registration or feedback was turned off meanwhile, turn it back on only after
its step 4.

## Account deletion: what is permanent
Account, profile, XP, favorites, leaderboard entries, certificates (their links stop working) and game
reactions linked to the account are removed and cannot be restored by the app. Kept: feedback-form messages
(no account link; delete on request), game activity rows already without an account, provider logs and
backups, and anything downloaded or shared. A signed-in token stays formally valid until it expires but can no
longer create data.
