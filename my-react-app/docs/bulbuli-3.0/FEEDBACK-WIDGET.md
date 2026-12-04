# Feedback widget and /admin dashboard

Files: `src/components/FeedbackModal.jsx` (+ `.css`), `src/feedback/feedbackForm.js` (+ test), `src/feedback/sendFeedback.js`,
`src/pages/AdminFeedback.jsx` (+ `.css`), `supabase/manual/user-feedback.sql`.

## 1. Supabase setup
1. Run `supabase/manual/user-feedback.sql` once in the Supabase SQL editor (table `feedback`, row level security so visitors can only insert, and the `get_feedback` function the dashboard reads through).
2. Store the admin password hash (use the same value as `VITE_ADMIN_PASSWORD`):

```sql
insert into public.admin_config (key, value)
values ('feedback_admin_password_sha256', encode(sha256(convert_to('YOUR-PASSWORD-HERE', 'utf8')), 'hex'))
on conflict (key) do update set value = excluded.value;
```

3. Set `VITE_ADMIN_PASSWORD` (Netlify environment settings, and `.env` locally). `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are already used by `src/supabaseClient.js`.

A `VITE_` variable is shipped to every browser, so this password is a light lock, not strong security. For real admin security use Supabase Auth.

## 2. Wiring into `src/App.jsx` (needs approval)
`src/App.jsx` is a protected file (`docs/qa/phase-3-1-untouched.sha256`), so this change is NOT applied yet. Applying it means these edits and updating the `src/App.jsx` line of that manifest:

```jsx
import AdminFeedback from './pages/AdminFeedback.jsx'
import { FeedbackLauncher } from './components/FeedbackModal.jsx'
// in RouteTitle: } else if (pathname === '/admin') { title = 'Feedback admin | Bulbuli'; description = 'Feedback sent by Bulbuli players.' }
// next to <AuthModal />:  <FeedbackLauncher />
// in <Routes>:            <Route path="/admin" element={<AdminFeedback />} />
```
