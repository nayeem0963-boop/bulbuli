-- Minimal prerequisite for 20261024000000_increment_score.sql.
-- The full profile and XP schema is still installed by 20261025000000.
-- Existing profiles are validated but never altered by this migration.
do $migration$
declare
  v_profiles regclass;
  v_problems text[] := array[]::text[];
begin
  if to_regclass('auth.users') is null then
    raise exception 'Cannot prepare public.profiles: required Supabase table auth.users is missing.'
      using errcode = '42P01';
  end if;

  v_profiles := to_regclass('public.profiles');

  if v_profiles is null then
    create table public.profiles (
      id uuid primary key references auth.users (id) on delete cascade,
      created_at timestamptz not null default now()
    );

    -- Keep the interim table closed to direct API access until the profile
    -- migration installs its explicit own-row policies and grants.
    alter table public.profiles enable row level security;
    v_profiles := 'public.profiles'::regclass;
  end if;

  if not exists (
    select 1
      from pg_attribute a
     where a.attrelid = v_profiles
       and a.attname = 'id'
       and a.atttypid = 'uuid'::regtype
       and a.attnotnull
       and not a.attisdropped
  ) then
    v_problems := array_append(v_problems, 'id must be a NOT NULL uuid column');
  elsif exists (
    select 1
      from pg_attrdef d
      join pg_attribute a on a.attrelid = d.adrelid and a.attnum = d.adnum
     where a.attrelid = v_profiles
       and a.attname = 'id'
       and not a.attisdropped
  ) then
    v_problems := array_append(v_problems, 'id must not have a default; it is supplied by auth.users');
  end if;

  if not exists (
    select 1
      from pg_attribute a
     where a.attrelid = v_profiles
       and a.attname = 'created_at'
       and a.atttypid = 'timestamptz'::regtype
       and a.attnotnull
       and not a.attisdropped
  ) then
    v_problems := array_append(v_problems, 'created_at must be a NOT NULL timestamptz column');
  elsif not exists (
    select 1
      from pg_attribute a
      join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
     where a.attrelid = v_profiles
       and a.attname = 'created_at'
       and upper(btrim(pg_get_expr(d.adbin, d.adrelid))) in ('NOW()', 'CURRENT_TIMESTAMP')
       and not a.attisdropped
  ) then
    v_problems := array_append(v_problems, 'created_at must default to now() or CURRENT_TIMESTAMP');
  end if;

  if not exists (
    select 1
      from pg_constraint c
     where c.conrelid = v_profiles
       and c.contype = 'p'
       and c.conkey = array[(
         select a.attnum
           from pg_attribute a
          where a.attrelid = v_profiles
            and a.attname = 'id'
            and not a.attisdropped
       )]::smallint[]
  ) then
    v_problems := array_append(v_problems, 'id must be the sole primary-key column');
  end if;

  if not exists (
    select 1
      from pg_constraint c
     where c.conrelid = v_profiles
       and c.contype = 'f'
       and c.confrelid = 'auth.users'::regclass
       and c.conkey = array[(
         select a.attnum
           from pg_attribute a
          where a.attrelid = v_profiles
            and a.attname = 'id'
            and not a.attisdropped
       )]::smallint[]
       and c.confkey = array[(
         select a.attnum
           from pg_attribute a
          where a.attrelid = 'auth.users'::regclass
            and a.attname = 'id'
            and not a.attisdropped
       )]::smallint[]
       and c.confdeltype = 'c'
       and c.confupdtype = 'a'
       and c.convalidated
  ) then
    v_problems := array_append(v_problems, 'id must reference auth.users(id) with ON DELETE CASCADE, ON UPDATE NO ACTION, and a validated constraint');
  end if;

  if cardinality(v_problems) > 0 then
    raise exception 'Existing public.profiles table is incompatible with the migration prerequisite: %',
      array_to_string(v_problems, '; ')
      using errcode = 'check_violation';
  end if;
end;
$migration$;
