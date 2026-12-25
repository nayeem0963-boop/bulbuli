# Proposal: XP and data hardening (NOT APPLIED)

**Superseded 2026-12-25** by the proposals in the private archive. What changed: no daily XP ceiling without
usage data; a per-game limit on a single award, taken from the largest reward the game code can produce, and
a delay for bursts. A retried award counts once, but the server cannot tell an invented new award from a real
one: XP and certificates show activity reported by the browser, **not verified attainment**.

None of this SQL has been run, not even on a test database, and none of it is in `supabase/migrations`. It is written from the repository's SQL. The live schema may differ: run the read-only checks in `DATA-INVENTORY.md` section 7 first, and save the current function definitions for rollback. All numeric limits are placeholders for the owner.

## What the current SQL allows
1. `award_xp`: any signed-in client can call it repeatedly, up to 500 per new event id, with no daily or rate limit.
2. `award_key_quest_round`: trusts reported metrics. Character XP can be up to 25 x duration (45,000 for a claimed 1800 s round); elapsed time is not checked. Only the Speed star bonus is capped.
3. `increment_score`: up to 200 per call, unlimited calls. `update (total_score)` is also granted directly, so any value can be written.
4. `leaderboards`: everyone can read `user_id`; signed-in users have direct insert/update, including timestamps. Scores are checked for plausibility only.
5. Certificates: public by default; name can come from an email prefix or Google name.
6. `feedback`, `game_feedback`, `game_events`: anonymous inserts with no limit.
7. `record_badges` accepts any well-formed badge id (cosmetic; certificates re-check XP and stats). Not changed here.

XP stays client-reported. Caps limit damage; they do not prove play.

Before sizing caps, measure real use:

```sql
select percentile_cont(array[0.5,0.99,1]) within group (order by s)
  from (select user_id, date_trunc('day', created_at), sum(amount) s from public.xp_events group by 1,2) t;
```

## A. Direct `total_score` writes and score caps

```sql
begin;
revoke update (total_score) on public.profiles from authenticated;

alter table public.profiles
  add column if not exists score_day date,
  add column if not exists score_today integer not null default 0,
  add column if not exists score_minute timestamptz,
  add column if not exists score_in_minute integer not null default 0;

create or replace function public.increment_score(delta integer)
returns integer language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare
  p public.profiles%rowtype;
  v_day date := (now() at time zone 'UTC')::date;
  v_min timestamptz := date_trunc('minute', now());
  v_today integer; v_minute integer; v_add integer;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if delta is null or delta < 1 then raise exception 'invalid delta' using errcode = '22023'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  if not found then raise exception 'profile not found'; end if;
  v_today  := case when p.score_day = v_day then p.score_today else 0 end;
  v_minute := case when p.score_minute = v_min then p.score_in_minute else 0 end;
  -- clamp instead of raising: the client retries errors forever and keeps adding to the batch
  v_add := greatest(0, least(delta, 200, 5000 - v_today, 600 - v_minute));
  update public.profiles
     set total_score = total_score + v_add,
         score_day = v_day, score_today = v_today + v_add,
         score_minute = v_min, score_in_minute = v_minute + v_add
   where id = auth.uid();
  return p.total_score + v_add;
end $$;
commit;
```

- **Effect:** existing totals unchanged. Points over a cap are dropped and the on-screen score falls back to the server total. Deltas over 200 (for example after being offline) are clamped, where today they fail and retry indefinitely.
- **Risk:** the fallback in `src/hooks/useScoreSync.js` (used only if the RPC is missing) stops working. Re-running `20261025…` re-grants the column; re-run the revoke afterwards.
- **Rollback:** `grant update (total_score) on public.profiles to authenticated;` then re-run the function from `20261024…`. The new columns can stay.

## B. XP daily and rate caps
Capped awards return success with `awarded = 0` or a smaller number. Raising an error would stall the client queue (`src/lib/xp.js` stops at the first error; code 22023 drops the item).

```sql
begin;
-- check the constraint name on the live database first
alter table public.xp_events drop constraint xp_events_amount_check;
alter table public.xp_events add constraint xp_events_amount_check check (amount between 0 and 500);

create or replace function public.xp_allowance(p_uid uuid, p_game text, p_requested integer)
returns integer language plpgsql stable security definer set search_path = pg_catalog, public, pg_temp as $$
declare
  v_start timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  v_total bigint; v_game bigint; v_recent bigint; v_guest bigint; v_cap integer;
begin
  select coalesce(sum(amount) filter (where created_at >= v_start),0),
         coalesce(sum(amount) filter (where created_at >= v_start and game_id = p_game),0),
         count(*) filter (where created_at > now() - interval '1 minute')
    into v_total, v_game, v_recent
    from public.xp_events where user_id = p_uid and created_at >= least(v_start, now() - interval '1 minute');
  if v_recent >= 60 then return 0; end if;
  v_cap := case p_game when 'key-quest' then 2000 else 1000 end;
  if p_game = 'guest-play' then
    select coalesce(sum(amount),0) into v_guest from public.xp_events where user_id = p_uid and game_id = p_game;
    v_cap := least(v_cap, greatest(0, 1000 - v_guest)::integer + v_game::integer);  -- lifetime 1000
  end if;
  return greatest(0, least(p_requested, 3000 - v_total, v_cap - v_game))::integer;
end $$;
revoke all on function public.xp_allowance(uuid, text, integer) from public, anon, authenticated;

create or replace function public.award_xp(p_game_id text, p_amount integer, p_event_id uuid default null)
returns table (new_xp integer, new_level integer, new_activities_completed integer, awarded integer)
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare
  v_uid uuid := auth.uid();
  v_event uuid := coalesce(p_event_id, gen_random_uuid());
  v_amount integer; v_rows integer;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if p_game_id is null or p_game_id not in (
    'math-hero','math-hero-pro','math-hero-pro-plus','shape-hunt','shape-sorting','sky-runner','ball-dash',
    'bouncy-hop','skyward-explorer','roboforge-3d','neon-velocity','sky-typewriter','sky-science-explorer',
    'world-explorer','html-architect','math-master','guest-play') then
    raise exception 'invalid game id' using errcode = '22023';
  end if;
  if p_amount is null or p_amount < 1 or p_amount > 500 then
    raise exception 'invalid xp amount' using errcode = '22023';
  end if;
  insert into public.profiles (id) values (v_uid) on conflict (id) do nothing;
  perform 1 from public.profiles where id = v_uid for update;  -- serialize, so caps cannot be raced
  v_amount := public.xp_allowance(v_uid, p_game_id, p_amount);
  insert into public.xp_events (id, user_id, game_id, amount)
  values (v_event, v_uid, p_game_id, v_amount) on conflict (id) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 1 and v_amount > 0 then
    update public.profiles p
       set xp = p.xp + v_amount, activities_completed = p.activities_completed + 1, last_played_at = now(),
           stats = jsonb_set(p.stats, array[p_game_id], jsonb_build_object(
             'xp', coalesce((p.stats -> p_game_id ->> 'xp')::integer,0) + v_amount,
             'plays', coalesce((p.stats -> p_game_id ->> 'plays')::integer,0) + 1,
             'last_played_at', now()), true)
     where p.id = v_uid;
  end if;
  return query select p.xp, p.level, p.activities_completed,
    case when v_rows = 1 then v_amount else 0 end
    from public.profiles p where p.id = v_uid;
end $$;
commit;
```

**Key Quest:** re-create `award_key_quest_round` by copying it from `20261128…` in full and adding one line directly after `v_total := v_character_xp + v_allowed_bonus;`:

```sql
    v_total := public.xp_allowance(v_uid, 'key-quest', v_total);
```

The existing chunking, idempotency and `if v_total > 0` handle clamped and zero values. A round clamped to zero still uses that day's star bonus record.

- **Effect:** earned XP, levels, badges and certificates are untouched. Heavy legitimate players, or a large offline backlog sent at once, can permanently lose XP above a limit. Device XP can then exceed account XP, and the UI gives no "limit reached" message.
- **Risk:** `guest-play` lifetime limit affects families with several devices. Re-running `20261025…` or `20261128…` overwrites these functions.
- **Rollback:** re-run `award_key_quest_round` and `award_xp` from `20261128…`. Keep the `0..500` constraint if zero rows exist (deleting them would let those event ids be replayed). `drop function public.xp_allowance(uuid,text,integer);` only after both functions are restored.

## C. Leaderboard `user_id` exposure
Revoking only the `user_id` column would break the client, which selects, filters and upserts on it (`supabaseLeaderboard.js`). This needs **SQL and client changes together**, in two steps.

Step 1, additive:

```sql
begin;
alter table public.leaderboards add column if not exists entry_id uuid not null default gen_random_uuid();
create unique index if not exists leaderboards_entry_id_key on public.leaderboards (entry_id);

create or replace function public.leaderboard_top(p_board text, p_limit integer default 50)
returns table (entry_id uuid, name text, score integer, distance integer, time_ms integer, crystals integer,
  max_speed_kmh integer, surges integer, difficulty text, skin text, trail text, wings text,
  has_ghost boolean, updated_at timestamptz, is_me boolean)
language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select entry_id, name, score, distance, time_ms, crystals, max_speed_kmh, surges, difficulty, skin, trail, wings,
         has_ghost, updated_at, coalesce(user_id = auth.uid(), false)
    from public.leaderboards where board_id = p_board
   order by score desc, updated_at limit least(greatest(coalesce(p_limit,50),1),100) $$;

create or replace function public.leaderboard_rank(p_board text, p_score integer)
returns integer language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select count(*)::integer + 1 from public.leaderboards where board_id = p_board and score > p_score $$;

create or replace function public.leaderboard_ghost(p_board text, p_entry uuid)
returns jsonb language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select ghost from public.leaderboards where board_id = p_board and entry_id = p_entry $$;

create or replace function public.leaderboard_mine(p_board text)
returns table (entry_id uuid, score integer, ghost jsonb)
language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select entry_id, score, ghost from public.leaderboards where board_id = p_board and user_id = auth.uid() $$;

create or replace function public.leaderboard_submit(p_board text, e jsonb, p_ghost jsonb default null)
returns void language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
begin
  if auth.uid() is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if p_board is null or p_board !~ '^(daily-\d{4}-\d{2}-\d{2}|endless)-(easy|medium|hard)$' then
    raise exception 'invalid board' using errcode = '22023';
  end if;
  if exists (select 1 from public.leaderboards where user_id = auth.uid()
              and updated_at > now() - interval '10 seconds') then
    raise exception 'too fast';
  end if;
  insert into public.leaderboards (board_id, user_id, name, score, distance, time_ms, crystals, max_speed_kmh,
         surges, difficulty, skin, trail, wings, ghost)
  values (p_board, auth.uid(), e->>'name', (e->>'score')::integer, (e->>'distance')::integer,
         (e->>'time_ms')::integer, (e->>'crystals')::integer, (e->>'max_speed_kmh')::integer,
         (e->>'surges')::integer, e->>'difficulty', e->>'skin', e->>'trail', e->>'wings', p_ghost)
  on conflict (board_id, user_id) do update set
    name = excluded.name, score = excluded.score, distance = excluded.distance, time_ms = excluded.time_ms,
    crystals = excluded.crystals, max_speed_kmh = excluded.max_speed_kmh, surges = excluded.surges,
    difficulty = excluded.difficulty, skin = excluded.skin, trail = excluded.trail, wings = excluded.wings,
    ghost = excluded.ghost;
end $$;

revoke all on function public.leaderboard_mine(text), public.leaderboard_submit(text,jsonb,jsonb) from public, anon;
grant execute on function public.leaderboard_mine(text), public.leaderboard_submit(text,jsonb,jsonb) to authenticated;
grant execute on function public.leaderboard_top(text,integer), public.leaderboard_rank(text,integer),
  public.leaderboard_ghost(text,uuid) to anon, authenticated;
commit;
```

Then change `supabaseLeaderboard.js` to call these, using `entry_id` as the row id, and deploy.

Step 2, after old clients are gone:

```sql
revoke all on public.leaderboards from anon, authenticated;
drop policy if exists "leaderboards are public" on public.leaderboards;
```

- **Effect:** scores are kept. Tabs or cached builds still using the old client fall back to device-only boards or show a load error.
- **Risk:** names stay public free text; consider generated nicknames. Ids already scraped remain known.
- **Rollback:** `grant select on public.leaderboards to anon, authenticated; grant insert, update on public.leaderboards to authenticated;` recreate the policy from `20261026120000…:84-86`, then redeploy the old client.

## D. Certificate name defaults

```sql
begin;
alter table public.profiles alter column certificate_name_display set default 'hidden';
alter table public.certificates alter column is_public set default false;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_name text;
begin
  v_name := left(btrim(coalesce(new.raw_user_meta_data ->> 'username', '')), 32);
  if char_length(v_name) < 2 then v_name := null; end if;
  insert into public.profiles (id, username) values (new.id, v_name) on conflict (id) do nothing;
  return new;
exception when others then
  raise warning 'handle_new_user failed for %: %', new.id, sqlerrm;
  return new;
end $$;
commit;
```

Also required: in `issue_certificate`, replace the `v_name` logic with `v_name := left(coalesce(nullif(btrim(v_profile.username),''), 'Bulbuli Learner'), 40);` (the client otherwise passes the Google name as `p_display_name`, see `src/achievements/player.js`). Change `DEFAULT_NAME_DISPLAY` in `src/achievements/privacy.js` to match, and check tests and sharing screens.

Optional cleanup of existing data (owner decision, back up first):

```sql
create table public._bak_cert_20261225 as select id, user_id, student_name, is_public from public.certificates;
create table public._bak_prof_20261225 as select id, username, avatar_url, certificate_name_display from public.profiles;
alter table public._bak_cert_20261225 enable row level security;
alter table public._bak_prof_20261225 enable row level security;
revoke all on public._bak_cert_20261225, public._bak_prof_20261225 from anon, authenticated;
update public.profiles p set username = null from auth.users u
 where u.id = p.id and lower(p.username) = lower(left(split_part(u.email,'@',1),32));
update public.certificates c set student_name = 'Bulbuli Learner' from auth.users u
 where u.id = c.user_id and lower(c.student_name) = lower(left(split_part(u.email,'@',1),40));
update public.certificates set is_public = false;
update public.profiles set certificate_name_display = 'hidden';
```

- **Effect:** the first two statements of the main block affect new rows only. New profiles also stop copying the sign-in provider's picture (`avatar_url`/`picture`). The cleanup breaks already-shared links (they show "private") until re-enabled, overrides choices families made (the data cannot tell a chosen value from a default), and also clears matching names a user chose. Google names already stored are not detected by these queries. Printed or downloaded copies are unaffected.
- **Rollback:** restore the two defaults (`'first_name'`, `true`), re-run `handle_new_user` from `20261025…` and `issue_certificate` from `20261030…`, and update rows back from the backup tables. Drop the backups after a set period: they hold personal data.

## E. Insert rate limits
Anonymous callers have no user id. This uses a site-wide ceiling plus a per-account limit, and stores no IP address.

```sql
begin;
create index if not exists game_feedback_created_idx on public.game_feedback (created_at);
create index if not exists game_events_created_idx on public.game_events (created_at);

-- stop clients setting id / created_at on feedback
revoke insert on public.feedback from anon, authenticated;
grant insert (user_name, rating, feedback_type, message, user_agent) on public.feedback to anon, authenticated;

create or replace function public.limit_inserts()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare n bigint; v_user text := to_jsonb(new) ->> 'user_id';
begin
  execute format('select count(*) from %I.%I where created_at > now() - interval ''1 minute''',
                 tg_table_schema, tg_table_name) into n;
  if n >= tg_argv[0]::integer then raise exception 'rate limit' using errcode = '54000'; end if;
  if v_user is not null then
    execute format('select count(*) from %I.%I where created_at > now() - interval ''1 minute'' and user_id = $1',
                   tg_table_schema, tg_table_name) into n using v_user::uuid;
    if n >= tg_argv[1]::integer then raise exception 'rate limit' using errcode = '54000'; end if;
  end if;
  return new;
end $$;

create trigger feedback_rate      before insert on public.feedback      for each row execute function public.limit_inserts('20','5');
create trigger game_feedback_rate before insert on public.game_feedback for each row execute function public.limit_inserts('120','10');
create trigger game_events_rate   before insert on public.game_events   for each row execute function public.limit_inserts('2000','100');
commit;
```

- **Effect:** no existing rows change. Over the limit the feedback form shows its send error; game reactions and analytics batches are silently lost.
- **Risk:** one abuser can use up the site-wide ceiling and block others. Counting is approximate under concurrency and adds cost per insert. For stronger protection use an Edge Function with CAPTCHA or gateway limits, and disclose any IP processing.
- **Rollback:** drop the three triggers and `limit_inserts()`; `grant insert on public.feedback to anon, authenticated;`.

**Related, needs its own change:** `get_feedback` lets anyone guess the admin password with no limit. A raising function cannot record its own failed attempts (the insert rolls back). Prefer requiring a signed-in admin (role in `app_metadata`) and revoking `anon` execute; until then use a long random password. This needs an admin page change.

## Testing on a separate Supabase project
1. Create a new project with no real user data. Run the eight migrations in filename order, then `supabase/manual/user-feedback.sql`.
2. Point a local `.env` at it (test URL and anon key only). Create users A and B with made-up emails. Set `VITE_ANALYTICS=off`; note that this does not disable Google Analytics in `index.html`, so block it in the browser.
3. Record the "before" behavior: A writes `total_score` directly, awards 500 XP in a loop, reads B's `user_id` from the leaderboard.
4. Apply one section at a time, testing through supabase-js with the anon key (the SQL editor bypasses RLS):
   - A: direct update is denied; the RPC clamps at each cap; a delta of 1000 adds at most 200; parallel calls do not exceed caps.
   - B: caps across games; same event id twice awards once; capped event returns 0 and the queue drains; parallel calls; `guest-play`; Key Quest chunks and duplicates; reset at UTC midnight (backdate rows).
   - C: table select/insert denied after step 2; anonymous top/rank/ghost work and contain no `user_id`; a lower score does not replace a best; `too fast` works; play a full race in the updated client.
   - D: sign up with email and with Google; username is null; verification shows "private" until enabled; no name leaks.
   - E: exceed each limit signed in and signed out; setting `created_at` is denied; a normal session is unaffected.
5. Run the rollback for each section and repeat step 3.
6. Run `npm test`, `npm run lint` and `npm run build`. Some tests read the migration files (certificates, XP chain), so adding these as migrations later may need test updates.

## Cannot be known without the live database
Which migrations are applied and in what order; current function bodies, grants, policies and constraint names; manual edits; row counts and real XP rates (needed to set caps); whether abuse has already happened; how many names derive from emails; auth and API rate limits already configured.
