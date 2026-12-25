# Environment isolation plan

## Problem (VERIFIED)
The tracked .env supplies the Supabase URL and publishable key to every build, including deploy previews.

## Build-time guard (recommended design)
Logic lives in a pure, tested module (for example my-react-app/scripts/supabase-env.js) called from vite.config.js when command is "build" or "serve".

Inputs: process.env merged over loadEnv(mode, root, 'VITE_'); NETLIFY; CONTEXT.

Rules:
1. Production ref = a constant holding the current project host (already public).
2. The production project is allowed only when NETLIFY === 'true' and CONTEXT === 'production', or when ALLOW_PRODUCTION_SUPABASE=1 is set deliberately. Deny by default: deploy-preview, branch-deploy, dev, unknown context, local and CI.
3. Denied and URL is production: set process.env.VITE_SUPABASE_URL = '' and process.env.VITE_SUPABASE_ANON_KEY = ''. Print one line naming the context and "Supabase disabled"; never print values. The existing client then hides sign-in and keeps XP local.
4. A non-production URL (staging) is allowed in any non-production context.
5. In production context, fail the build if URL or key is missing, so a broken production site is not published.
6. In every context, fail the build if the key is a secret key (sb_secret_ prefix, or JWT role service_role).
7. Compare the parsed lower-cased hostname, not the raw string. A custom Supabase domain must be added to the production list.

VERIFIED in a throwaway project with the repository's Vite: assigning an empty string to process.env.VITE_SUPABASE_URL inside the config function beats the .env value, for both `import.meta.env.X` and `const env = import.meta.env; env.X` (the app uses the second form). Prefer this over `define`.

Tests: unit tests for each context; a build with CONTEXT=deploy-preview followed by a search of dist/ for the production ref (expect none); a build with NETLIFY=true CONTEXT=production (expect it).

Risk for the release: if production is built anywhere other than a Netlify production context (manual upload of a local dist, another host), sign-in would be off. Confirm the Netlify production mapping, or set the opt-in there, before merging to main.

Limits: the guard protects only builds made from commits that contain it. Earlier preview permalinks and other branches still reach production. It does not protect the database: anyone can use the public key, so RLS and rate limits are still needed.

The review build already reads no .env (vite.review.config.js, envDir review/) and needs no change.

## Staging options
1. Now, no cost: previews with Supabase off (guard), plus mocked tests.
2. Database tests: local Supabase or plain Postgres inside the cloud sandbox with the repo migrations and synthetic data. NOT VERIFIED that Docker or images are available.
3. Hosted staging: a second Supabase project (free tier may allow it; NOT VERIFIED for this account). Needs owner approval. Set its URL and publishable key as Netlify variables scoped to Deploy Previews and Branch deploys. Supabase branching is paid (INFERRED; check current pricing).

## Owner actions
- In Netlify, check whether VITE_SUPABASE_* are set in the UI for all contexts; scope production values to Production only.
- Remove VITE_ADMIN_PASSWORD from all contexts.
- Local development will have sign-in off unless .env.local points at staging or the opt-in is set.
