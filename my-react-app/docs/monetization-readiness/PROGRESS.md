# Monetization Readiness Programme: progress and handover

Resume from this file. Work branch `claude/quirky-hypatia-l9ztw5`, preview branch
`bulbuli-3-foundation`, draft PR 6 into `main` (not to be merged without owner approval).

## Missing input

The programme's "master prompt" (phase definitions, acceptance criteria and the six specialist
roles) was not in the start message or the repository. Phase 0 used these roles instead: privacy and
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
