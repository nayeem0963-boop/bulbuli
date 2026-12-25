# Independent QA report (specialist F), 2026-12-25
Scope: unpushed commit 4e8e97b (vs f10f8fb) and the untracked supabase/proposed/ and scripts/db-test/.
No production database requests, form submissions or tracked-file edits.

## Commands run
- `npm test`: 977 pass, 0 fail, 1 todo. `npm run lint`: exit 0 (warnings only).
- `node scripts/db-test/run.mjs`: all results as expected (local PostgreSQL with a Supabase stub, not real Supabase).
- `vite build` (plain, and deploy-preview with inherited production variables): no supabase host in output.
- `NETLIFY=true CONTEXT=production` build: production host present (files inspected only).

## Verdicts
| Domain | Verdict | Notes |
|---|---|---|
| Preview database isolation | CONDITIONAL PASS | Holds for new builds. Older preview links are unaffected. Plan rules 5 and 6 (fail a production build with missing or secret key) are not implemented. |
| Graceful degradation without accounts | CONDITIONAL PASS | Guest pages load with no page errors at 1280 and 360 px; admin says not configured; feedback button is hidden. `/login` still shows a working-looking form: Google sign-in lands on a browser error page (localhost:54321), password log-in shows "Failed to fetch". |
| Production build behaviour | CONDITIONAL PASS | bulbuli.org answers with Netlify headers. A build made any other way ships with accounts silently off. Netlify settings NOT VERIFIED. |
| Analytics removal | VERIFIED PASS | No Google Analytics or tag manager in built output. The currently live site still loads it until a release. |
| Legal draft pages | CONDITIONAL PASS | Bangla toggle, keyboard toggle, focus outlines and 360 px work; noindex and draft labels present. Wording: the "do not track" opt-out covers activity records, not "How was it?" answers; deletion text says such answers may remain, while proposed SQL deletes them. Legal and Bangla review NOT VERIFIED. |
| Account deletion | CONDITIONAL PASS | UI off by default; SQL tests pass. Not tested signed-in in a browser or on real Supabase. Browser IndexedDB learning data is not cleared (no live route found). Needs all repository migrations applied first. |
| Proposed migrations | CONDITIONAL PASS | Do not apply without staging. Functions replaced from repository copies would overwrite any live drift (also true of rollbacks). Ceilings are placeholders with availability trade-offs. owner-decision 103 and 104 break the current client, as labelled. |
| Content fixes | VERIFIED PASS | Home-row words use only introduced keys; Bird/fish wording is sound in English (Bangla needs a fluent reader). |
| Hosted PR preview | NOT VERIFIED | Returned HTTP 401 on every route from this session, so it cannot be offered as a checkable preview without access. |
| Live site | Read-only | Home, login, admin and a game load. /privacy redirects home (not released). No supabase requests were attempted on those page loads. |

## Before publishing
- The repository is public. proposed/ and db-test/ are held back through .git/info/exclude; keep it so until the owner decides.
- MASTER-PROMPT.md words the admin password as "previously exposed"; the assessment found no confirmed exposure.
- CHILD_PRIVACY report section 3 still says the sign-in dialog has no legal links; it now has them.
