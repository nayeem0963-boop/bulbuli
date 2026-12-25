# Monetization Readiness Programme: progress and handover

Resume from this file. Work branch `claude/quirky-hypatia-l9ztw5`, preview branch
`bulbuli-3-foundation`, draft PR 6 into `main` (not to be merged without owner approval).

## Status (2026-12-25)

**Preview visual review: PASS** from the owner, on the preview of `fc11621`. This is not approval to
release to production.

**Readiness verdict: not ready to monetize.** The code changes are ready to be considered for release;
charging money or showing ads waits on:

1. A published privacy policy, terms and contact, and legal review.
2. A decision on Google Analytics for children, and consent for accounts.
3. Account and data deletion.
4. Server-side limits on XP and certificates, and the other database changes in the hardening proposal.
5. A decision on what stays free. No payment or subscription system exists or was built.

**Before or with a release:** remove `VITE_ADMIN_PASSWORD` from Netlify and set a new admin password
in Supabase. A release to `main` also triggers the GitHub Pages deployment.

## Missing input

The programme's "master prompt" (phase definitions, acceptance criteria and the six specialist
roles) was not in the start message or the repository. The owner then chose to continue with these roles instead: privacy and
child safety, security and backend, performance, accessibility, product and SEO, and independent QA.

## Hosting evidence (2026-12-25)

- Netlify site `brilliant-liger-01aeac` builds pull requests: status "Deploy Preview ready" on PR 6
  (`https://deploy-preview-6--brilliant-liger-01aeac.netlify.app`).
- GitHub records `github-pages` deployments of `main` as well. Which host serves `bulbuli.org` is not
  confirmed. Netlify headers and redirects do nothing on GitHub Pages.
- No deploy status was seen for a push to `bulbuli-3-foundation` alone, so branch deploys are not
  confirmed.
- `.env` is committed (Supabase URL and publishable key), so previews use the **production** Supabase
  project. There is no isolated test data: do not test sign-up, XP or feedback on a preview unless
  writing to production is acceptable.
- Not checked: Netlify environment variables, base directory, domain settings.

## Batch 1: privacy and security (no database, XP or payment changes)

- `/admin` password is checked only by the server; it is no longer built into the site.
- Google Analytics does not load when a page is opened on `/certificate/*` or `/auth/*`.
  Limit: it can still see a certificate address reached by in-app navigation.
- Feedback form asks children to check with a grown-up and not give their full name or school.
- The grown-up check asks a new multiplication each time.
- Netlify security headers (nosniff, frame, referrer, permissions).
- Hidden Skyward Explorer removed from the sitemap; quiz page has share metadata.
- Dependency patches: 4 advisories to 0. Vite is held on `~8.3.8`; 8.4 re-splits the whole bundle.
  The bundle inventory changes by one renamed chunk and one new runtime file.
- Protected-file pins updated for `index.html`, `public/sitemap.xml`, `src/App.jsx`.

## Batch 2: accessibility

- Quiz: the lesson drawer holds focus when it covers the page; focus follows the question, a wrong
  answer and a practice decision; Escape in a text field no longer leaves practice.
- Home typing warm-up: Escape closes it, Tab stays inside, focus returns to its button.
- HTML Architect: Escape then Tab leaves the code editor.
- Contrast raised on the home page, dark pills, math family faint text, HTML Architect, VoxelCraft
  panels and the dark quiz error text. VoxelCraft header wraps at 320px.

## Batch 3

- `/game`: keyboard block building, announced position and results, headings.
- Unknown addresses show a bilingual not-found page (noindex); removed games still redirect home.
- Arcade files are preloaded; the robot studio loads only in Build & Create. Math Hero age pill contrast.
- Drafts for owner decisions: `DATA-INVENTORY.md`, `PRIVACY-AND-TERMS-DRAFT.md` (unpublished),
  `XP-AND-DATA-HARDENING-PROPOSAL.md` (SQL not applied, not tested).

## Still open

- Screen readers, the signed-in dashboard, and keyboard building on mobile are untested.
- Not done: splitting Dashboard, Login, share and certificate routes (small gain, needs chunk-error
  handling); smaller in-game Math Hero image; per-route share metadata.
- Parents/about page: waits for the analytics and privacy decisions.
- Long-cache `/assets/*` with a 404 rule (deployment configuration: needs approval).

## Owner decisions

1. **Analytics.** Google Analytics still loads for children with no consent. Remove it (recommended;
   first-party `game_events` exists), or keep it behind parental consent.
2. **Privacy policy, terms, contact.** None exist. Needs the operator's legal name, a contact address,
   minimum age and countries served, then legal review.
3. **Accounts for children.** `/login` has no age screen or parental consent. No account or data
   deletion exists.
4. **Admin password.** After release, remove `VITE_ADMIN_PASSWORD` from Netlify and change the password:
   earlier builds contain it. Until then treat stored feedback as readable by anyone.
5. **Database changes (need approval).** XP can be awarded without limit by a signed-in client
   (`award_xp`); `total_score` is directly writable; leaderboard names and account IDs are public;
   certificates can show an email-derived name and are public by default; anonymous inserts are not
   rate limited. These block selling anything tied to XP or certificates.
6. **What stays free.** Site text and structured data currently promise free access.

## Not verified

Live Supabase policies and settings, signed-in flows, hosted preview behaviour, which laws apply.
