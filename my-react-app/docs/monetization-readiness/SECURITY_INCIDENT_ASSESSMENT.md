# Admin password exposure assessment (public summary, updated 2026-12-25)

The detailed assessment is not stored here because this repository is public; the owner received it directly.

## How the two earlier statements fit together

An earlier note said past builds contained the password. That was an **inference from the code**: any build made
while `VITE_ADMIN_PASSWORD` was set would include it. No build was seen to contain it. A later note said no
exposure was found; that covered **only the current live build**. Both are restated below by scope.

| Class | Finding |
|---|---|
| Confirmed exposure | **None.** |
| No exposure found, inspected | The live `bulbuli.org` admin script was built with the variable unset. Git history holds no password value. |
| Potential exposure | **Any** build of the current `main`, or of earlier code, made while the variable was set: Vite bundles every `VITE_` variable, not only the ones the code reads. That covers earlier preview and production deploys. |
| Could not be inspected | Older preview addresses (access protection, HTTP 401, not bypassed), other permanent deploy links, Netlify variable history, whether protection was on at the time, and Supabase logs. The private copy lists the specific builds. |
| Confirmed compromise | **None.** No breach is claimed. |

The live bundle's list of bundled variables holds only the Supabase address and publishable key. The work branch
now lets only named variables into a build. **`main` still bundles all of them**, so do not set
`VITE_ADMIN_PASSWORD` anywhere before this is released.

The inspection method was checked against two local builds of the production code, one with a made-up
password and one without; it told them apart. No credential was printed.

## Owner actions (none taken; each needs your authority)

1. In Netlify, check whether `VITE_ADMIN_PASSWORD` is, or ever was, set in any context.
2. If it was, or you cannot tell: change the admin password in Supabase (it does not affect the public site,
   only `/admin`), remove the variable, and delete old deploys made while it was set (the private copy lists the candidates).
3. If that password was used anywhere else, change it there too.
4. If it was set, review Supabase logs for calls to the feedback function and take advice on any notice duty.
