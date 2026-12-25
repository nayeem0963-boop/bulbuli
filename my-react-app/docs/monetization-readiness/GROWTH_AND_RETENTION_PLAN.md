# Growth and retention plan

Constraint: no new apps, no advertising or third-party tracking, no manipulative engagement (no loss
streaks, countdown pressure, notifications to children or pay prompts). No baseline metrics exist.

## Done in this pass (discoverability)
- Sitemap: added `/play/brain-challenge` and the CSS, JavaScript, Python, Git and Web Basics course
  addresses; removed `/drive`, which no page or catalogue card links to (the page still works).
- `robots.txt` unchanged.

## Findings not yet fixed
1. All app routes are served the home page's static HTML: title, description, **canonical `/`** and share
   card. Route metadata appears only after JavaScript. Link previews for a game show the home card.
2. No route-specific metadata for `/play/brain-challenge` or `/drive`; unknown `/games/<id>` is indexable.
3. Bangla has no separate addresses, so it cannot be targeted in search.
4. `/quiz/` has one static title and no canonical for six courses; `engine.js` sets the title later.
5. Which host serves `bulbuli.org` is unconfirmed. On GitHub Pages, direct visits to SPA routes may not
   work as they do on Netlify. Check before relying on any sitemap entry.

## Next steps, in order
1. Confirm hosting and that each sitemap address returns 200 on the live domain (owner or hosting work).
2. Submit the sitemap in a search engine's webmaster tool (owner account; no tracking script needed).
3. Per-route static HTML at build time, after step 1. Not done now: it changes the build file list, and a
   `route/index.html` file can redirect to a trailing slash that the router's exact path checks do not
   handle. Prototype `route.html` output and verify on a hosted preview.
4. A parents page stating what is taught, what is free and what data is kept (builds on the `/parents` draft).
5. Continuity inside the existing app: "continue where you left off" and a suggested next activity from
   progress already stored on the device.
6. Outreach with the existing Math Hero share page to parents and teachers, sent by adults.

## Retention, honestly
`game_events` carries no visitor id for anyone, so returning users and retention cannot be measured, and
should not be added without a privacy decision. Use round completion, early exits and feedback reactions
as quality signals, plus consented interviews with parents and teachers.
