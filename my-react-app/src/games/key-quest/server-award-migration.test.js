import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const migrationUrl = new URL('../../../supabase/migrations/20261128000000_key_quest_speed_xp_cap.sql', import.meta.url)

test('server migration serializes a UTC-day Speed bonus cap and blocks the generic bypass', async () => {
  const sql = await readFile(migrationUrl, 'utf8')
  assert.match(sql, /create table if not exists public\.key_quest_round_awards/i)
  assert.match(sql, /select \* into v_profile from public\.profiles where id = v_uid for update/i)
  assert.match(sql, /clock_timestamp\(\) at time zone 'UTC'/i)
  assert.match(sql, /least\(v_requested_bonus, greatest\(0, 15 - v_used_bonus\)\)/i)
  assert.match(sql, /p_game_id = 'key-quest'.*Key Quest rounds must use award_key_quest_round/s)
  assert.match(sql, /grant execute on function public\.award_key_quest_round/i)
  assert.match(sql, /on conflict \(event_id\) do nothing/i)
})
