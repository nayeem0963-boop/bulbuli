# Child privacy and account lifecycle report (specialist C)

Local, uncommitted changes. No production service was contacted, nothing was deployed, and no legal compliance or approval is claimed.

## 1. Google Analytics: removed
- Loader and config removed from `index.html` and `share/math-hero/index.html`; `quiz/index.html` had none. A test now fails if any of the three loads it.
- Built output contains no `googletagmanager`, `google-analytics`, `gtag(` or the property id.
- Browser (flag-on build, all non-local requests intercepted): 0 GA requests over home, subject page, login, certificate page, auth callback, quiz, share page, footer navigation, legal pages, a game, dashboard and deletion.
- Still needed: the live site keeps sending to GA until this is released. Owner to decide on retention/deletion of the existing GA property data. Cookies already set on visitors' devices (`_ga*`) are not actively removed.
- Still third party: Google Fonts (seen in the browser run), Google speech audio for the Bangla Math Hero voice (`src/components/MathHeroMascot.jsx`, `src/promo/adVoice.js`; not exercised), Google sign-in/profile picture, Supabase, the host.

## 2. First-party game_events
| Topic | Finding |
|---|---|
| Identifiers | SQL defaults `user_id` to `auth.uid()`, so signed-in events were linked to the account. No visitor/device id. |
| IP / user agent | Not stored in the table; the host and Supabase still receive them (server logs not inspectable here). |
| Retention | None active. The 13-month pg_cron job is commented out. |
| Read access | SQL revokes client reads; anyone can insert. |
| Rate limits | None server side. Anonymous inserts can be flooded or forged. |
| Necessity | Feeds only `game_funnel_30d`; `user_id` is not used by it. Feedback reaction/tags duplicated `game_feedback`. |

Client changes (`src/analytics/`): events are sent with the public key only (no account link, verified with a signed-in session); feedback event carries only the game id; nothing sent under Global Privacy Control / Do Not Track; 300 events per page load cap (bug guard, not a rate limit).

Owner and backend follow-up: retention and server-side limits for stored events and feedback (details are kept with the private security reports).

## 3. Draft information pages
`/privacy`, `/terms`, `/parents` in English and Bangla (`src/privacy/`), labelled drafts, with highlighted "Owner to provide" gaps (operator, contact, countries, minimum age, retention, hosting, storage location, moderation, payments, ownership, liability, rights). Linked from the home footer, `/login` and the dashboard.
- **Gap:** the sign-in dialog (`src/auth/AuthModal.jsx`) has no links; that file was outside my ownership. Fix: render `<LegalLinks />` inside `.auth-modal-body` (mind the dialog staying open on navigation: close it on link click).
- The Bangla text needs review by a fluent human, and both languages by a lawyer.
- The pages describe current source. Re-check them if other workstreams change certificate, leaderboard, naming or XP data handling. They say the deletion function removes account data "is meant to": confirm against specialist A's SQL once final, and after it is applied.

## 4. Account deletion UI
- Dashboard section, rendered only when the build has `VITE_ACCOUNT_DELETION=on` (default off). Requires typing DELETE; calls `rpc('delete_my_account', {confirm:'DELETE'})` with the user's session, no user id; no service-role key.
- On success: local sign-out, clears this app's localStorage/sessionStorage keys (including guest progress, which the UI says), reloads home. On error nothing local is removed.
- Not cleared: IndexedDB `bulbuli-learning-*` (no production route found) and Cache Storage (holds only the offline page).
- Tested with a mocked server only. **Do not turn the flag on** until the SQL is applied to staging and checked with synthetic accounts, including that one user cannot delete another and that retained rows match the pages.
- No re-authentication beyond the session: decide whether a shared family device needs a password re-check.

## 5. Age and consent (decisions for owner and lawyer)
There is no age check or parental consent. The multiplication gate is not consent and is bypassable (`/login`, the dialog).

Options:
1. Guest-only for children: accounts only for adults, stated at sign-up. Least data; relies on self-declaration.
2. Neutral age screen at sign-up, with accounts blocked below the chosen age. No extra identity data if the answer is not stored; easy to get around.
3. Parent-owned accounts with child nicknames: parent email with verifiable confirmation. More work, more data about parents.
4. A formal verifiable-consent method or vendor where law requires it. Highest cost and collection.

Also to decide: countries served (sets the age threshold and method), existing accounts that may belong to children, Google sign-in for children, public-by-default certificates and name defaults taken from email/Google, operator contact and request handling time.

## 6. Verification
- `npm test`: 978 tests, 976 pass, 1 todo, 1 fail. The failure is the pin for `vite.config.js`, changed by another workstream; its owner must update `docs/qa/phase-3-1-untouched.sha256`.
- Pins updated for `index.html` and `src/App.jsx`; `docs/qa/dist-baseline.txt` gains the `LegalPage` and `preferences` chunks.
- oxlint on my files: clean.
- Browser check also found and fixed the floating theme button covering the language switch on legal pages.

`docs/monetization-readiness/DATA-INVENTORY.md` and `PRIVACY-AND-TERMS-DRAFT.md` still describe GA and account-linked events and need updating by their owner.
