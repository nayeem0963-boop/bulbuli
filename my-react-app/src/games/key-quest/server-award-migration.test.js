import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const migrationUrl = new URL('../../../supabase/migrations/20261128000000_key_quest_speed_xp_cap.sql', import.meta.url)
const profilesMigrationUrl = new URL('../../../supabase/migrations/20261025000000_profiles_and_xp.sql', import.meta.url)
const registryUrl = new URL('../registry.js', import.meta.url)
const learningTransactionsUrl = new URL('../../learning/store/transactions.js', import.meta.url)

async function migrationAndCallers() {
  const [sql, profilesSql, registry, learningTransactions] = await Promise.all([
    readFile(migrationUrl, 'utf8'),
    readFile(profilesMigrationUrl, 'utf8'),
    readFile(registryUrl, 'utf8'),
    readFile(learningTransactionsUrl, 'utf8'),
  ])
  return { sql, profilesSql, registry, learningTransactions }
}

function genericGameIds(sql) {
  const block = sql.match(/if p_game_id not in \(([\s\S]*?)\) then/)?.[1]
  assert.ok(block, 'generic award must use an explicit game ID allowlist')
  return [...block.matchAll(/'([^']+)'/g)].map((match) => match[1]).sort()
}

test('profile level is generated from the established formula and returned after XP updates', async () => {
  const { sql, profilesSql } = await migrationAndCallers()
  assert.match(profilesSql, /create or replace function public\.level_for_xp\(p_xp integer\)[\s\S]*?floor\(sqrt\(greatest\(coalesce\(p_xp, 0\), 0\) \/ 100\.0\)\)::integer \+ 1/i)
  assert.match(profilesSql, /add column if not exists level integer generated always as \(public\.level_for_xp\(xp\)\) stored/i)
  assert.match(profilesSql, /create trigger profiles_touch_updated_at[\s\S]*?execute function public\.touch_updated_at\(\)/i)
  assert.match(profilesSql, /new\.updated_at := now\(\)/i)
  assert.doesNotMatch(profilesSql, /new\.level\s*=/i)

  assert.match(sql, /update public\.profiles as p[\s\S]*?returning \* into v_profile/i)
  assert.match(sql, /return query select v_character_xp, v_allowed_bonus, v_total,[\s\S]*?v_profile\.xp, v_profile\.level, v_profile\.activities_completed/i)
})

test('generic XP allowlist preserves every registered non-Key-Quest game and its other live callers', async () => {
  const { sql, profilesSql, registry, learningTransactions } = await migrationAndCallers()
  const registeredIds = [...registry.matchAll(/^ {4}id: '([a-z0-9-]+)',([\s\S]*?)(?=^ {2}\},)/gm)]
    .map((match) => match[2].match(/^ {4}progressId: '([a-z0-9-]+)'/m)?.[1] ?? match[1])
    .filter((id) => id !== 'key-quest')
  const liveIds = [...new Set([
    ...registeredIds,
    'guest-play',
    // Retired launchers still have historical XP/progress records and remain
    // valid server award IDs for old clients or delayed syncs.
    'ball-dash',
    'shape-sorting',
    'sky-science-explorer',
    ...[...learningTransactions.matchAll(/(?:SKY_GAME_ID|WORLD_GAME_ID) = '([a-z0-9-]+)'/g)].map((match) => match[1]),
  ])].sort()

  assert.deepEqual(genericGameIds(sql), liveIds)
  for (const alias of ['key-quest-speed', 'key-quest-legacy', 'key-quest-anything', 'keyquest-speed', 'arbitrary-game']) {
    assert.ok(!genericGameIds(sql).includes(alias), `${alias} must not be accepted by generic award_xp()`)
  }
  assert.match(sql, /invalid game id for generic XP: %/)

  const existingAwardXpBody = profilesSql.match(/create function public\.award_xp\([\s\S]*?as \$\$([\s\S]*?)\n\$\$;/i)?.[1]
  const currentAwardXpBody = sql.match(/create or replace function public\.award_xp\([\s\S]*?as \$\$([\s\S]*?)\n\$\$;/i)?.[1]
  const existingAwardXpUpdate = existingAwardXpBody?.match(/update public\.profiles as p[\s\S]*?where p\.id = v_uid;/)?.[0]
  const currentGenericUpdate = currentAwardXpBody?.match(/update public\.profiles as p[\s\S]*?where p\.id = v_uid;/)?.[0]
  assert.ok(existingAwardXpUpdate && currentGenericUpdate)
  assert.equal(currentGenericUpdate.replace(/\s+/g, ' ').trim(), existingAwardXpUpdate.replace(/\s+/g, ' ').trim(),
    'generic XP arithmetic, activity counts, and per-game stats remain byte-equivalent after whitespace normalization')
})

test('award migration keeps an auditable round-to-chunk relation without rewriting old xp events', async () => {
  const { sql } = await migrationAndCallers()
  assert.match(sql, /add column if not exists key_quest_round_event_id uuid/i)
  assert.match(sql, /add column if not exists key_quest_chunk_index integer/i)
  assert.match(sql, /create unique index if not exists xp_events_key_quest_round_chunk_idx[\s\S]*?where key_quest_round_event_id is not null/i)
  assert.match(sql, /gen_random_uuid\(\)[\s\S]*?p_event_id, v_chunk_index/i)
  assert.match(sql, /v_chunk_index := v_chunk_index \+ 1/i)
  assert.match(sql, /on conflict \(event_id\) do nothing/i)
})

test('server endpoint checks identity, serializes concurrent rounds, preserves modes, and handles duplicates', async () => {
  const { sql } = await migrationAndCallers()
  assert.match(sql, /if v_uid is null then[\s\S]*?errcode = '28000'/i)
  assert.match(sql, /select \* into v_profile from public\.profiles where id = v_uid for update/i)
  assert.match(sql, /v_day := \(clock_timestamp\(\) at time zone 'UTC'\)::date/i)
  assert.match(sql, /least\(v_requested_bonus, greatest\(0, 15 - v_used_bonus\)\)/i)
  assert.match(sql, /if p_mode = 'speed' then[\s\S]*?v_allowed_bonus := least\(/i)
  assert.match(sql, /if v_existing\.user_id <> v_uid[\s\S]*?Key Quest event id reused with different data/i)
  assert.match(sql, /v_duplicate := true[\s\S]*?v_total := v_existing\.total_xp_awarded/i)
  assert.match(sql, /if v_total > 0 then[\s\S]*?v_part := v_total;\s*while v_part > 0 loop/i,
    'zero-XP rounds create no xp_events chunk and do not update profile timestamps or counters')
  assert.match(sql, /activities_completed = p\.activities_completed \+ v_parts/i)
  assert.match(sql, /'plays',[\s\S]*?\+ v_parts/i)
})

test('SECURITY DEFINER endpoints have constrained search paths and authenticated-only execute grants', async () => {
  const { sql, profilesSql } = await migrationAndCallers()
  assert.equal((sql.match(/security definer/gi) ?? []).length, 2)
  assert.equal((sql.match(/set search_path = pg_catalog, public, pg_temp/gi) ?? []).length, 2)
  assert.match(sql, /alter table public\.key_quest_round_awards enable row level security/i)
  assert.match(sql, /revoke all on public\.key_quest_round_awards from public, anon, authenticated, service_role/i)
  assert.match(profilesSql, /alter table public\.xp_events enable row level security/i)
  assert.match(profilesSql, /revoke insert, update, delete on public\.xp_events from anon, authenticated/i)
  assert.match(sql, /revoke all on function public\.award_key_quest_round\([\s\S]*?from public, anon/i)
  assert.match(sql, /grant execute on function public\.award_key_quest_round\([\s\S]*?to authenticated/i)
  assert.match(sql, /alter function public\.award_key_quest_round\(uuid, text, integer, integer, integer\) owner to postgres/i)
  assert.match(sql, /revoke all on function public\.award_xp\([\s\S]*?from public, anon/i)
  assert.match(sql, /grant execute on function public\.award_xp\([\s\S]*?to authenticated/i)
  assert.match(sql, /alter function public\.award_xp\(text, integer, uuid\) owner to postgres/i)
})
