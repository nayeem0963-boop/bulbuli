# Netlify deployment verification (2026-12-25)

| Check | Result | Label |
|---|---|---|
| PR 6 preview for f10f8fb | status success, "Deploy Preview ready!", deploy 6b2dec01f9eaff3f5a34dfff | VERIFIED |
| PR 6 preview for fc11621 (owner-approved) | success, deploy 6b2de663b0a466bc5acaf19e | VERIFIED |
| Redirect rules on those deploys | 1 processed | VERIFIED |
| Header rules on those deploys | 1 processed | VERIFIED |
| main 98f30fc | only PR 5 preview status; no header rules | VERIFIED |
| Preview URL https://deploy-preview-6--brilliant-liger-01aeac.netlify.app loads | blocked by network policy | NOT VERIFIED |
| Served headers, SPA deep links, service worker | same | NOT VERIFIED |
| Branch deploy of bulbuli-3-foundation | no separate evidence; fc11621 shows only a deploy-preview status | NOT VERIFIED |
| Production deploy and domain | no GitHub evidence | NOT VERIFIED |

Notes
- The preview URL tracks the PR head (the work branch), not bulbuli-3-foundation. Pushing to bulbuli-3-foundation alone has not been shown to deploy anything (VERIFIED that AGENTS.md and the workflow assume it does; record the discrepancy).
- To pin the approved build, use the deploy permalink of 6b2de663b0a466bc5acaf19e from the Netlify log page (INFERRED form https://<deploy-id>--brilliant-liger-01aeac.netlify.app).

Owner or unrestricted-network checks after each publish
1. Open the preview: home, /quiz/, /share/math-hero, a deep link, an unknown address.
2. `curl -sI <preview>/` shows nosniff, SAMEORIGIN, Referrer-Policy, Permissions-Policy.
3. Once the guard ships: build log says Supabase disabled, sign-in is hidden, and the network panel shows no supabase.co requests.
