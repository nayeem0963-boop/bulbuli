// Static migration contract tests only. These inspect SQL text and do not
// prove that PostgreSQL can execute the migration chain.
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'

const migrationsUrl = new URL('../../../supabase/migrations/', import.meta.url)
const readMigration = (name) => readFile(new URL(name, migrationsUrl), 'utf8')

const prerequisiteName = '20261023000000_profiles_prerequisite.sql'
const scoreName = '20261024000000_increment_score.sql'
const profilesName = '20261025000000_profiles_and_xp.sql'
const keyQuestName = '20261128000000_key_quest_speed_xp_cap.sql'

const existingNames = [
  scoreName,
  profilesName,
  '20261026000000_favorites_feedback_events.sql',
  '20261026120000_neon_velocity_leaderboards.sql',
  '20261028000000_badges.sql',
  '20261030000000_certificates.sql',
  keyQuestName,
]

test('static contract: prerequisite sorts before the score migration', async () => {
  const names = (await readdir(migrationsUrl)).filter((name) => name.endsWith('.sql')).sort()
  assert.equal(names[0], prerequisiteName)
  assert.equal(names[1], scoreName)
  assert.equal(names.length, 8)
})

test('static contract: empty-install profile is minimal, auth-linked, and RLS protected', async () => {
  const sql = await readMigration(prerequisiteName)
  assert.match(sql, /create table public\.profiles\s*\(\s*id uuid primary key references auth\.users\s*\(id\) on delete cascade,\s*created_at timestamptz not null default now\(\)\s*\)/i)
  assert.match(sql, /alter table public\.profiles enable row level security/i)
  assert.doesNotMatch(sql, /grant\s+(all|select|insert|update|delete)\b/i)
  assert.doesNotMatch(sql, /create\s+policy\b/i)
  assert.doesNotMatch(sql, /create\s+(extension|trigger|index|function)\b/i)
})

test('static contract: an existing profile relation is validated without data/schema rewrites', async () => {
  const sql = await readMigration(prerequisiteName)
  assert.match(sql, /v_profiles := to_regclass\('public\.profiles'\)/i)
  assert.match(sql, /if v_profiles is null then[\s\S]*?create table public\.profiles/i)
  assert.match(sql, /a\.attname = 'id'[\s\S]*?a\.atttypid = 'uuid'::regtype[\s\S]*?a\.attnotnull/i)
  assert.match(sql, /id must not have a default; it is supplied by auth\.users/i)
  assert.match(sql, /a\.attname = 'created_at'[\s\S]*?a\.atttypid = 'timestamptz'::regtype[\s\S]*?a\.attnotnull/i)
  assert.match(sql, /created_at must default to now\(\) or CURRENT_TIMESTAMP/i)
  assert.match(sql, /c\.contype = 'p'[\s\S]*?id must be the sole primary-key column/i)
  assert.match(sql, /c\.contype = 'f'[\s\S]*?c\.confrelid = 'auth\.users'::regclass[\s\S]*?c\.confdeltype = 'c'[\s\S]*?c\.confupdtype = 'a'[\s\S]*?c\.convalidated/i)
  assert.match(sql, /Existing public\.profiles table is incompatible[\s\S]*?array_to_string\(v_problems/i)
  assert.doesNotMatch(sql, /\b(drop|truncate|delete\s+from|update\s+public\.profiles)\b/i)
  assert.doesNotMatch(sql, /alter table public\.profiles\s+(?!enable row level security)/i)
})

test('static contract: score and full profile migrations extend the same prerequisite table', async () => {
  const [prerequisite, score, profiles] = await Promise.all([
    readMigration(prerequisiteName),
    readMigration(scoreName),
    readMigration(profilesName),
  ])
  assert.match(prerequisite, /created_at timestamptz not null default now\(\)/i)
  assert.match(score, /alter table public\.profiles\s+add column if not exists total_score integer not null default 0/i)
  assert.match(score, /create or replace function public\.increment_score/i)
  assert.match(profiles, /create table if not exists public\.profiles\s*\(\s*id\s+uuid primary key references auth\.users\s*\(id\) on delete cascade,\s*created_at timestamptz not null default now\(\)/i)
  assert.match(profiles, /alter table public\.profiles\s+add column if not exists created_at[\s\S]*?add column if not exists username[\s\S]*?add column if not exists xp/i)
  assert.match(profiles, /if exists \([\s\S]*?column_name = 'total_score'[\s\S]*?grant update \(total_score\) on public\.profiles to authenticated/i)
})

test('static contract: full chain keeps Key Quest as final XP award implementation', async () => {
  const names = (await readdir(migrationsUrl)).filter((name) => name.endsWith('.sql')).sort()
  assert.deepEqual(names, [prerequisiteName, ...existingNames])
  const [profiles, keyQuest] = await Promise.all([
    readMigration(profilesName),
    readMigration(keyQuestName),
  ])
  assert.ok(names.indexOf(keyQuestName) > names.indexOf(profilesName))
  assert.match(profiles, /drop function if exists public\.award_xp/i)
  assert.match(keyQuest, /create or replace function public\.award_xp/i)
  assert.match(keyQuest, /p_game_id not in\s*\([\s\S]*?\)/i)
  assert.match(keyQuest, /grant execute on function public\.award_xp\(text, integer, uuid\) to authenticated/i)
})
