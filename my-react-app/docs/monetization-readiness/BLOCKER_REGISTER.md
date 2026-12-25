# Release blocker register (2026-12-25)

Severity: **High** blocks a paid or public-promotion release; **Medium** blocks release until handled; **Low** can follow.
"Live" means `bulbuli.org`, which still runs `main` and none of this branch.

| # | Blocker | Sev. | Evidence | Required action | Who | Done when | Status |
|---|---|---|---|---|---|---|---|
| 1 | Server-side integrity and abuse limits missing on live | High | Reproduced on a local copy of the repository SQL; details private | Staging test, then authorised production change | Owner, then engineer | `staging.mjs hardened` passes and production is verified read-only | Prepared and tested locally; waiting for staging |
| 2 | No staging project | High | Only one Supabase project is configured | Follow `STAGING_SETUP.md` | Owner | Preview log says `targets: staging` | Waiting for owner |
| 3 | XP limits, existing certificates, leaderboard table and shared admin password | High | `OWNER_INPUTS.md` items 6, 7, 10, 11 | Approve the private `owner-decision` files or not | Owner | Decisions recorded; matching tests pass on staging | Safer defaults built; approval needed |
| 4 | Privacy notice and terms are drafts | High | Placeholders in `/privacy`, `/terms` | Supply `OWNER_INPUTS.md`; legal review | Owner, lawyer | Reviewed text with no placeholders | Waiting for owner |
| 5 | Child accounts and parental consent | High | No consent step exists | Decide and get legal review | Owner, lawyer | Written decision, implemented and tested | Waiting for owner |
| 6 | Account deletion and admin MFA unproven on real Supabase | High | Tested only on local stand-ins | Test on staging | Engineer | Checks pass on staging and signed-in browser test | Waiting for staging |
| 7 | Possible past admin password exposure | Medium | `SECURITY_INCIDENT_ASSESSMENT.md` | Check Netlify variable history; rotate if set | Owner | Confirmed never set, or rotated and old deploys removed | Waiting for owner |
| 8 | Public repository describes unfixed weaknesses | Medium | Repository visibility is public | Decide visibility (check GitHub Pages impact) | Owner | Decision made | Waiting for owner |
| 9 | Live site still has registration and feedback on | Medium | `ACCOUNT_LIFECYCLE_AND_RESTORATION.md` | Decide whether to pause new sign-ups meanwhile | Owner | Decision made | Waiting for owner |
| 10 | Live site still loads Google Analytics | Medium | Read of live home page | Release after approval | Owner | Live page has no Google tag | Fixed in branch, not released |
| 11 | Build bundled every `VITE_` variable; look-alike staging settings accepted | Medium | Independent review, sentinel builds | None further | Engineer | Sentinel builds clean | Fixed in branch |
| 12 | Hosted preview visual review | Medium | Owner passed all ten items (2026-12-25) for the accepted build; `/admin` and the leaderboard posting box changed since | Glance at those two | Owner | Owner says pass | Passed, two small changes to confirm |
| 13 | `main` is not protected | Medium | GitHub reports it unprotected | Turn on branch protection | Owner | Direct pushes refused | Waiting for owner |
| 14 | Bangla text and learning content not expert-reviewed | Low | `EDUCATIONAL_QUALITY_AUDIT.md` | Fluent reader review | Owner | Review recorded | Open |
| 15 | No demand evidence | High for monetization | No users or payment research | Run `MONETIZATION_VALIDATION_PLAN.md` | Owner | Agreed thresholds met | Not started |
