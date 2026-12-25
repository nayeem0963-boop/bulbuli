-- Run this once in the Supabase SQL editor. (It is not in supabase/migrations because tests pin that folder to the XP/profile chain.)
-- Site-wide feedback widget (src/components/FeedbackModal.jsx) and the admin dashboard (src/pages/AdminFeedback.jsx).
-- Separate from public.game_feedback (the one-tap "How was it?" card after a game).

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_name text not null default 'Anonymous' check (char_length(user_name) between 1 and 40),
  rating smallint not null check (rating between 1 and 5),
  feedback_type text not null default 'General' check (feedback_type in ('General', 'Bug Report', 'Feature Suggestion')),
  message text not null check (char_length(btrim(message)) between 1 and 1000),
  user_agent text check (user_agent is null or char_length(user_agent) <= 300),
  created_at timestamptz not null default now()
);

create index if not exists feedback_created_at_idx on public.feedback (created_at desc);

-- Row level security: visitors (the anon key) may ONLY add feedback. Nobody can read, change or delete rows through the
-- public API; the admin page reads through get_feedback() below.
alter table public.feedback enable row level security;

drop policy if exists "anyone can send feedback" on public.feedback;
create policy "anyone can send feedback"
  on public.feedback for insert
  to anon, authenticated
  with check (true); -- the column checks above are the validation

revoke all on public.feedback from anon, authenticated;
grant insert on public.feedback to anon, authenticated;

-- The admin password lives here as a SHA-256 hash. RLS is on with no policies, so the table cannot be read through the API.
create table if not exists public.admin_config (
  key text primary key,
  value text not null
);
alter table public.admin_config enable row level security;
revoke all on public.admin_config from anon, authenticated;

-- Reads all feedback, newest first, but only for the right password.
create or replace function public.get_feedback(admin_password text)
returns setof public.feedback
language plpgsql
security definer
set search_path = public
as $$
declare
  expected text;
begin
  select value into expected from public.admin_config where key = 'feedback_admin_password_sha256';
  if expected is null
     or admin_password is null
     or encode(sha256(convert_to(admin_password, 'utf8')), 'hex') <> expected then
    raise exception 'invalid admin password' using errcode = '42501';
  end if;
  return query select * from public.feedback order by created_at desc limit 1000;
end;
$$;

revoke all on function public.get_feedback(text) from public;
grant execute on function public.get_feedback(text) to anon, authenticated;

-- AFTER running this file, set the admin password once (choose a long one; attempts are not limited):
--
--   insert into public.admin_config (key, value)
--   values ('feedback_admin_password_sha256', encode(sha256(convert_to('YOUR-PASSWORD-HERE', 'utf8')), 'hex'))
--   on conflict (key) do update set value = excluded.value;
