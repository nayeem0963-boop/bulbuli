-- Key Quest: server-calculated, idempotent round awards with a UTC daily cap
-- on Speed Challenge star-bonus XP. Character XP and all other games retain
-- their existing reward behavior.

create table if not exists public.key_quest_round_awards (
  event_id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  mode text not null check (mode in ('speed', 'home', 'words')),
  duration_seconds integer not null,
  correct_characters integer not null,
  mistakes integer not null,
  stars integer not null check (stars between 0 and 3),
  character_xp integer not null check (character_xp >= 0),
  requested_star_bonus_xp integer not null check (requested_star_bonus_xp between 0 and 15),
  star_bonus_xp_awarded integer not null check (star_bonus_xp_awarded between 0 and 15),
  total_xp_awarded integer not null check (total_xp_awarded >= 0),
  utc_day date not null,
  created_at timestamptz not null default now()
);

create index if not exists key_quest_round_awards_user_day_idx
  on public.key_quest_round_awards (user_id, utc_day, mode);

-- Preserve a stable audit link from each XP chunk to its round. Existing
-- xp_events stay intact because both new columns are nullable. XP event IDs
-- remain random to avoid collisions with the global UUID primary key.
alter table public.xp_events
  add column if not exists key_quest_round_event_id uuid,
  add column if not exists key_quest_chunk_index integer;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'xp_events_key_quest_chunk_pair'
       and conrelid = 'public.xp_events'::regclass
  ) then
    alter table public.xp_events
      add constraint xp_events_key_quest_chunk_pair
      check (
        (key_quest_round_event_id is null) = (key_quest_chunk_index is null)
        and (key_quest_chunk_index is null or key_quest_chunk_index >= 0)
      );
  end if;
end;
$$;

create unique index if not exists xp_events_key_quest_round_chunk_idx
  on public.xp_events (key_quest_round_event_id, key_quest_chunk_index)
  where key_quest_round_event_id is not null;

alter table public.key_quest_round_awards enable row level security;
revoke all on public.key_quest_round_awards from public, anon, authenticated, service_role;

create or replace function public.award_key_quest_round(
  p_event_id uuid,
  p_mode text,
  p_duration_seconds integer,
  p_correct_characters integer,
  p_mistakes integer
)
returns table (
  character_xp_awarded integer,
  star_bonus_xp_awarded integer,
  total_xp_awarded integer,
  new_xp integer,
  new_level integer,
  new_activities_completed integer,
  duplicate boolean
)
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_day date;
  v_attempts integer;
  v_accuracy integer;
  v_stars integer;
  v_character_xp integer;
  v_requested_bonus integer;
  v_allowed_bonus integer;
  v_total integer;
  v_used_bonus integer;
  v_inserted integer := 0;
  v_duplicate boolean := false;
  v_existing public.key_quest_round_awards%rowtype;
  v_part integer;
  v_parts integer := 0;
  v_chunk_index integer := 0;
  v_part_event uuid;
  v_profile public.profiles%rowtype;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_event_id is null or p_mode is null or p_mode not in ('speed', 'home', 'words')
      or p_duration_seconds is null or p_correct_characters is null or p_mistakes is null then
    raise exception 'invalid Key Quest round' using errcode = '22023';
  end if;
  if (p_mode = 'speed' and p_duration_seconds not in (60, 180, 300, 600, 900, 1800))
      or (p_mode <> 'speed' and p_duration_seconds <> 60)
      or p_correct_characters < 0 or p_mistakes < 0 then
    raise exception 'invalid Key Quest round metrics' using errcode = '22023';
  end if;
  if p_correct_characters::bigint > p_duration_seconds::bigint * 25
      or p_mistakes::bigint > p_duration_seconds::bigint * 100 then
    raise exception 'invalid Key Quest round metrics' using errcode = '22023';
  end if;

  -- This row lock serializes every Key Quest award for the user. In particular,
  -- concurrent Speed rounds cannot both spend the same remaining daily allowance.
  insert into public.profiles (id) values (v_uid) on conflict (id) do nothing;
  select * into v_profile from public.profiles where id = v_uid for update;
  v_day := (clock_timestamp() at time zone 'UTC')::date;

  select * into v_existing
    from public.key_quest_round_awards where event_id = p_event_id;
  if found then
    if v_existing.user_id <> v_uid or v_existing.mode <> p_mode
        or v_existing.duration_seconds <> p_duration_seconds
        or v_existing.correct_characters <> p_correct_characters
        or v_existing.mistakes <> p_mistakes then
      raise exception 'Key Quest event id reused with different data' using errcode = '22023';
    end if;
    v_duplicate := true;
    v_character_xp := v_existing.character_xp;
    v_allowed_bonus := v_existing.star_bonus_xp_awarded;
    v_total := v_existing.total_xp_awarded;
  else
    v_attempts := p_correct_characters + p_mistakes;
    v_accuracy := case when v_attempts = 0 then 100
      else round(p_correct_characters::numeric / v_attempts * 100)::integer end;
    v_stars := case when p_correct_characters = 0 then 0
      when v_accuracy >= 95 then 3
      when v_accuracy >= 80 then 2
      else 1 end;
    v_character_xp := p_correct_characters;
    v_requested_bonus := v_stars * 5;
    v_allowed_bonus := v_requested_bonus;

    if p_mode = 'speed' then
      select coalesce(sum(a.star_bonus_xp_awarded), 0)::integer into v_used_bonus
        from public.key_quest_round_awards a
       where a.user_id = v_uid and a.mode = 'speed' and a.utc_day = v_day;
      v_allowed_bonus := least(v_requested_bonus, greatest(0, 15 - v_used_bonus));
    end if;

    v_total := v_character_xp + v_allowed_bonus;
    insert into public.key_quest_round_awards (
      event_id, user_id, mode, duration_seconds, correct_characters, mistakes,
      stars, character_xp, requested_star_bonus_xp, star_bonus_xp_awarded,
      total_xp_awarded, utc_day
    ) values (
      p_event_id, v_uid, p_mode, p_duration_seconds, p_correct_characters, p_mistakes,
      v_stars, v_character_xp, v_requested_bonus, v_allowed_bonus, v_total, v_day
    ) on conflict (event_id) do nothing;
    get diagnostics v_inserted = row_count;
    if v_inserted <> 1 then
      -- A UUID collision from another account cannot be allowed to award twice.
      select * into v_existing from public.key_quest_round_awards where event_id = p_event_id;
      if v_existing.user_id <> v_uid or v_existing.mode <> p_mode
          or v_existing.duration_seconds <> p_duration_seconds
          or v_existing.correct_characters <> p_correct_characters
          or v_existing.mistakes <> p_mistakes then
        raise exception 'Key Quest event id reused with different data' using errcode = '22023';
      end if;
      v_duplicate := true;
      v_character_xp := v_existing.character_xp;
      v_allowed_bonus := v_existing.star_bonus_xp_awarded;
      v_total := v_existing.total_xp_awarded;
    end if;
  end if;

  if not v_duplicate then
    if v_total > 0 then
      -- Keep the established XP event ledger and cap each XP event at 500.
      v_part := v_total;
      while v_part > 0 loop
        v_part_event := gen_random_uuid();
        insert into public.xp_events (
          id, user_id, game_id, amount, key_quest_round_event_id, key_quest_chunk_index
        ) values (
          v_part_event, v_uid, 'key-quest', least(v_part, 500), p_event_id, v_chunk_index
        );
        v_part := v_part - least(v_part, 500);
        v_parts := v_parts + 1;
        v_chunk_index := v_chunk_index + 1;
      end loop;

      update public.profiles as p
         set xp = p.xp + v_total,
             activities_completed = p.activities_completed + v_parts,
             last_played_at = now(),
             stats = jsonb_set(
               p.stats,
               array['key-quest'],
               jsonb_build_object(
                 'xp', coalesce((p.stats -> 'key-quest' ->> 'xp')::integer, 0) + v_total,
                 'plays', coalesce((p.stats -> 'key-quest' ->> 'plays')::integer, 0) + v_parts,
                 'last_played_at', now()
               ),
               true
             )
       where p.id = v_uid
       returning * into v_profile;
    end if;
  end if;

  return query select v_character_xp, v_allowed_bonus, v_total,
    v_profile.xp, v_profile.level, v_profile.activities_completed, v_duplicate;
end;
$$;

-- Run this Supabase migration as postgres; make the definer explicit so it
-- owns/bypasses RLS on the XP tables it updates.
alter function public.award_key_quest_round(uuid, text, integer, integer, integer) owner to postgres;
revoke all on function public.award_key_quest_round(uuid, text, integer, integer, integer) from public, anon;
grant execute on function public.award_key_quest_round(uuid, text, integer, integer, integer) to authenticated;

-- Only audited live game IDs may use the generic endpoint. This blocks arbitrary
-- aliases (including key-quest-speed / key-quest-legacy) without blocking any
-- existing game or guest carry-over caller. New games must be added here.
create or replace function public.award_xp(
  p_game_id text,
  p_amount integer,
  p_event_id uuid default null
)
returns table (
  new_xp integer,
  new_level integer,
  new_activities_completed integer,
  awarded integer
)
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_event_id uuid := coalesce(p_event_id, gen_random_uuid());
  v_inserted integer := 0;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_game_id is null or p_game_id !~ '^[a-z0-9-]{1,40}$' then
    raise exception 'invalid game id: %', p_game_id using errcode = '22023';
  end if;
  if p_game_id not in (
    'math-hero',
    'math-hero-pro',
    'math-hero-pro-plus',
    'shape-hunt',
    'shape-sorting',
    'sky-runner',
    'ball-dash',
    'bouncy-hop',
    'skyward-explorer',
    'roboforge-3d',
    'neon-velocity',
    'sky-typewriter',
    'sky-science-explorer',
    'world-explorer',
    'html-architect',
    'math-master',
    'guest-play'
  ) then
    raise exception 'invalid game id for generic XP: %', p_game_id using errcode = '22023';
  end if;
  if p_amount is null or p_amount < 1 or p_amount > 500 then
    raise exception 'invalid xp amount: %', p_amount using errcode = '22023';
  end if;

  insert into public.profiles (id) values (v_uid) on conflict (id) do nothing;
  insert into public.xp_events (id, user_id, game_id, amount)
  values (v_event_id, v_uid, p_game_id, p_amount)
  on conflict (id) do nothing;
  get diagnostics v_inserted = row_count;

  if v_inserted = 1 then
    update public.profiles as p
       set xp = p.xp + p_amount,
           activities_completed = p.activities_completed + 1,
           last_played_at = now(),
           stats = jsonb_set(
             p.stats,
             array[p_game_id],
             jsonb_build_object(
               'xp', coalesce((p.stats -> p_game_id ->> 'xp')::integer, 0) + p_amount,
               'plays', coalesce((p.stats -> p_game_id ->> 'plays')::integer, 0) + 1,
               'last_played_at', now()
             ),
             true
           )
     where p.id = v_uid;
  end if;

  return query select p.xp, p.level, p.activities_completed,
    case when v_inserted = 1 then p_amount else 0 end
    from public.profiles as p where p.id = v_uid;
end;
$$;

alter function public.award_xp(text, integer, uuid) owner to postgres;
revoke all on function public.award_xp(text, integer, uuid) from public, anon;
grant execute on function public.award_xp(text, integer, uuid) to authenticated;
