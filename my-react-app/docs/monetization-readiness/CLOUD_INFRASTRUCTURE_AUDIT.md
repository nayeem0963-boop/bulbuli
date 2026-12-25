# Cloud infrastructure audit (2026-12-25)

Labels: VERIFIED = observed in the repository or GitHub REST API. INFERRED = reasoned from evidence. NOT VERIFIED = could not be checked.

## Access limits
- VERIFIED: the session's network policy refuses bulbuli.org, www.bulbuli.org, both netlify.app hosts and nayeem0963-boop.github.io (proxy CONNECT 403). No HTTP headers or page content were observed.
- NOT VERIFIED: DNS records (the lookup returned no address and no dig/host output was obtained).
- VERIFIED: GitHub Pages settings, environments, hooks and Actions variables endpoints are refused by the proxy.

## Branches and PR
- VERIFIED: main 98f30fc; bulbuli-3-foundation fc11621; claude/quirky-hypatia-l9ztw5 f10f8fb. PR 6 is open, draft, base main, head f10f8fb, mergeable state clean.
- VERIFIED: branch list entries inspected show no branch protection (quirky-hypatia, pensive-planck, game-library-cleanup-review). Protection of main: main is also unprotected (VERIFIED: protected=false), so nothing technical prevents a direct push; recommend protection.

## GitHub Pages
- VERIFIED: has_pages=true; only workflow is pages-build-deployment; runs are for main; latest deployment 98f30fc succeeded at https://nayeem0963-boop.github.io/bulbuli/.
- VERIFIED (build log, job 145136389364): Jekyll 3.10, source ".", theme primer, no npm or Vite build. The artifact holds the repository as static files: index.html rendered from README.md, AGENTS.html, and my-react-app/ sources (src, docs, supabase/*.sql, quiz, review and voxelcraft-studio sources).
- VERIFIED: the file list has no .env (dotfiles excluded) and no built dist/.
- INFERRED: Pages does not serve the working app. The root is the README; my-react-app/index.html points at /src/main.jsx, which does not resolve under /bulbuli/.
- INFERRED: that my-react-app/index.html still runs its inline Google Analytics snippet if visited on Pages.
- INFERRED: because no Vite build runs, Pages never held a build-time VITE_ADMIN_PASSWORD. Netlify builds and their permalinks are where it could be.

## Which host serves bulbuli.org
- VERIFIED: no CNAME file on any ref or in history; the Pages deployment URL is the github.io address, not bulbuli.org.
- INFERRED (strong): bulbuli.org is not served by GitHub Pages, since branch-based Pages keeps a custom domain in a CNAME file.
- INFERRED (moderate): Netlify site brilliant-liger-01aeac serves it (the only other host with evidence; SPA routes and canonical URLs assume an app at the domain root).
- NOT VERIFIED: the Netlify domain mapping, DNS, and whether any third host is involved.

## Netlify
- VERIFIED: config is my-react-app/netlify.toml: `npm run build`, publish `dist`, SPA redirect, four headers on /*, one extra context [context.phase2a-review] (review build).
- INFERRED: base directory is my-react-app (no root netlify.toml, yet Netlify reports processing its redirect and header rules).
- VERIFIED: deploy previews run for PRs (3, 4, 5, 6).
- NOT VERIFIED: production branch, production deploy state, branch-deploy settings, UI environment variables, domains. No Netlify status was found for a branch-only push; commits mention triggering branch deploys (phase2a-review, amazon-review) but no result is recorded. origin/amazon-review carries its own [context.amazon-review].

## Headers
- VERIFIED: Netlify reports "1 header rule processed" for f10f8fb and fc11621, "No header rules processed" for main's 98f30fc. So the new headers are not on main.
- NOT VERIFIED: headers actually served.
- Gap: no Content-Security-Policy. HSTS is not declared (NOT VERIFIED whether the host adds it).
- VERIFIED (config): headers and redirects are Netlify-only; GitHub Pages ignores them.

## SPA routing and service worker
- VERIFIED (config): `/* -> /index.html 200`; built files such as /quiz/ and /share/math-hero win over the rewrite.
- INFERRED: a missing /assets/* file returns index.html with 200, which breaks stale lazy chunks. Do not add long caching without a 404 rule.
- VERIFIED: public/sw.js handles navigations only (network first, offline.html fallback) and caches only offline.html.
- VERIFIED: GitHub Pages has no SPA fallback configured (no 404.html).

## Data environment
- VERIFIED: .env is tracked on main, preview and work branches in a public repository, with VITE_SUPABASE_URL and a publishable-type VITE_SUPABASE_ANON_KEY. vite.config.js has no context handling, so any build without an override uses that project.
- INFERRED: that project is production.

## Recommendation
1. Make Netlify the single production host. Owner confirms in Netlify: domain bulbuli.org, production branch main, base my-react-app.
2. After confirming DNS points at Netlify, the owner unpublishes GitHub Pages (Settings, Pages). Do not do it before that check.
3. Owner checks (read only): `dig +short bulbuli.org`, `curl -sI https://bulbuli.org` (look for `server: Netlify` / `x-nf-request-id` versus `server: GitHub.com`), Netlify Domain management.
4. Check that VITE_ADMIN_PASSWORD is not set in Netlify (see the lead update below).

## Lead update, later on 2026-12-25 (supersedes the access limits above)

The network policy was extended and the live hosts were read (GET requests only).

- VERIFIED: `https://bulbuli.org` answers with `server: Netlify` and a Netlify request id; `www` redirects to it.
  Netlify is the authoritative production host.
- VERIFIED: the GitHub Pages address serves the repository as static files, not the app.
- VERIFIED: the live site sends HSTS and none of the other security headers (they arrive with a release).
- VERIFIED: the live `/admin` script was built without `VITE_ADMIN_PASSWORD`, so it contains no password.
- VERIFIED: the live home page still loads Google Analytics (removed in this work branch, not released).
