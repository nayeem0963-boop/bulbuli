import test from 'node:test'
import assert from 'node:assert/strict'
import { SupabaseLeaderboard } from './supabaseLeaderboard.js'

const session = { auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) } }
const row = { entry_id: 'e1', name: 'Bird 1A2B', score: 10, has_ghost: true }

test('uses the server functions, which carry no account id', async () => {
  const calls = []
  const board = new SupabaseLeaderboard({
    ...session,
    rpc: async (name) => {
      calls.push(name)
      return { data: { leaderboard_top: [row], leaderboard_mine: [{ entry_id: 'e1', score: 50 }], leaderboard_rank: 3 }[name] ?? null, error: null }
    },
    from: () => assert.fail('the table must not be touched'),
  })
  const [top] = await board.top('endless-easy')
  assert.equal(top.id, 'e1')
  assert.equal(top.ghostId, 'e1')
  assert.deepEqual(await board.submit('endless-easy', { score: 10 }), { id: 'e1', rank: 3, improved: false, bestScore: 50 })
  assert.ok(!calls.includes('leaderboard_submit'), 'a lower score is not saved')
})

test('falls back to the table only while a function is missing; other errors surface', async () => {
  const chain = { select: () => chain, eq: () => chain, order: () => chain, limit: async () => ({ data: [{ user_id: 'u', name: 'A', score: 1 }], error: null }) }
  const old = new SupabaseLeaderboard({ ...session, rpc: async () => ({ error: { code: 'PGRST202' } }), from: () => chain })
  assert.equal((await old.top('endless-easy'))[0].id, 'u')
  const broken = new SupabaseLeaderboard({ ...session, rpc: async () => ({ error: { code: '42501', message: 'no' } }), from: () => assert.fail('no fallback') })
  await assert.rejects(broken.top('endless-easy'))
})
