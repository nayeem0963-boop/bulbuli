# Admin password exposure assessment (public summary, 2026-12-25)

The detailed assessment is not stored here because this repository is public; the owner received it directly.

| Question | Finding |
|---|---|
| Confirmed exposure | **None found.** The current `bulbuli.org` build contains no admin password: the variable was unset when it was built. |
| Potential access | No evidence. Supabase logs were not available to this review. |
| Confirmed compromise | **None.** No breach is claimed. |
| Secrets in git history | No password value, secret key or private key found. `.env` holds a URL and a publishable key. |
| Not checked | Netlify environment settings, older deploy permalinks and earlier deploy previews, Supabase settings and logs. |

## Owner checklist

1. In Netlify, confirm `VITE_ADMIN_PASSWORD` is not set in any context. If it is, or ever was, treat that value as
   exposed: change the admin password in Supabase, remove the variable, and delete old deploys built with it.
2. If that password was reused anywhere else, change it there too.
3. If it was ever set, review Supabase logs for calls to the feedback function and take advice on any notification duty.

Rotating or removing the server-side password does not break the public site; it only locks `/admin`.
