# Admin credential checks (owner, about 15 minutes; read-only until step 5)

1. **Netlify settings:** Site configuration → Environment variables. Is `VITE_ADMIN_PASSWORD` present, in any
   deploy context? Also look at team-level variables.
2. **Netlify history:** Team → Audit log (if your plan has it) for changes to that variable. If there is no
   history, record "cannot tell".
3. **Old deploys:** Deploys list, entries since 2026-12-04. While signed in, open one, visit `/admin`: a
   "password is not set" notice means that build had none. Try no passwords.
4. **Supabase logs:** Logs → API gateway, filter path `/rest/v1/rpc/get_feedback`. Note unfamiliar addresses,
   bursts or successful (200) calls you did not make. Retention is short on the free plan.
5. **If it was set, or you cannot tell** (needs your decision): set a new long password hash in Supabase using
   the steps in `supabase/manual/user-feedback.sql`, remove the Netlify variable, delete affected deploys.
   The public site is unaffected.
6. Record the result in `SECURITY_INCIDENT_ASSESSMENT.md`, without any password.

Lasting fix: the named administrator with an authenticator in `RELEASE_SEQUENCE.md` steps 6 and 9.
