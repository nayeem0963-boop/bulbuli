# Feedback widget and /admin dashboard

> **2026-12-25:** `/admin` on this branch no longer uses a shared password. It signs in a named Supabase
> account with an authenticator code; see `docs/monetization-readiness/RELEASE_SEQUENCE.md`. The password
> steps below describe `main` until that is released.

Files: `src/components/FeedbackModal.jsx` (+ `.css`), `src/feedback/feedbackForm.js` (+ test), `src/feedback/sendFeedback.js`,
`src/pages/AdminFeedback.jsx` (+ `.css`), `supabase/manual/user-feedback.sql`.

## 1. Supabase setup
1. Run `supabase/manual/user-feedback.sql` once in the Supabase SQL editor (table `feedback`, row level security so visitors can only insert, and the `get_feedback` function the dashboard reads through).
2. Store the admin password hash (choose a long password; the server does not limit attempts):

```sql
insert into public.admin_config (key, value)
values ('feedback_admin_password_sha256', encode(sha256(convert_to('YOUR-PASSWORD-HERE', 'utf8')), 'hex'))
on conflict (key) do update set value = excluded.value;
```

The password is checked only by `get_feedback` in Supabase. `VITE_ADMIN_PASSWORD` is no longer read: remove it from Netlify and `.env` if present. Any build made while it was set contains the old value, so change the password in that case.

## 2. Wiring into `src/App.jsx` (applied)
`src/App.jsx` is a protected file (`docs/qa/phase-3-1-untouched.sha256`); this wiring was approved by the owner and its manifest line updated. The edits:

```jsx
import AdminFeedback from './pages/AdminFeedback.jsx'
import { FeedbackLauncher } from './components/FeedbackModal.jsx'
// in RouteTitle: } else if (pathname === '/admin') { title = 'Feedback admin | Bulbuli'; description = 'Feedback sent by Bulbuli players.' }
// next to <AuthModal />:  <FeedbackLauncher />
// in <Routes>:            <Route path="/admin" element={<AdminFeedback />} />
```
