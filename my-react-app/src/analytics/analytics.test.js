import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { eventsRequest, optedOut, sanitizeParams } from './analytics.js'
import { EARLY_EXIT_MS, EVENT_NAMES, EVENTS } from './events.js'

test('event names are the agreed ones', () => {
  assert.deepEqual([...EVENT_NAMES].sort(), [
    'game_completed', 'game_exited', 'game_exited_early', 'game_favorited',
    'game_feedback_submitted', 'game_started', 'game_unfavorited',
  ])
  assert.equal(EVENTS.GAME_EXITED_EARLY, 'game_exited_early')
  assert.equal(EARLY_EXIT_MS, 15000)
})

test('sanitizeParams keeps small flat values and drops the rest', () => {
  const out = sanitizeParams({
    game_id: 'memory-match',
    xp: 12,
    bad_number: Number.NaN,
    ok: true,
    tags: ['too_hard', 7, 'boring'],
    nested: { a: 1 },
    'Bad-Key': 'x',
    empty: null,
  })
  assert.deepEqual(out, { game_id: 'memory-match', xp: 12, ok: true, tags: ['too_hard', 'boring'] })
})

test('events are sent with the public key only, so no account id can be attached', () => {
  const [url, init] = eventsRequest([{ event: 'game_started' }], 'https://x.example/', 'public-key')
  assert.equal(url, 'https://x.example/rest/v1/game_events')
  assert.equal(init.headers.Authorization, 'Bearer public-key')
  assert.equal(init.credentials, 'omit')
  assert.doesNotMatch(init.body, /user_id/)
})

test('browser opt-out signals are honoured', () => {
  assert.equal(optedOut({ globalPrivacyControl: true }), true)
  assert.equal(optedOut({ doNotTrack: '1' }), true)
  assert.equal(optedOut({}), false)
})

test('no page loads Google Analytics', () => {
  for (const page of ['index.html', 'share/math-hero/index.html', 'quiz/index.html']) {
    const html = readFileSync(new URL(`../../${page}`, import.meta.url), 'utf8')
    assert.doesNotMatch(html, /googletagmanager|google-analytics|gtag|dataLayer|G-BWCEHNBE2P/i, page)
  }
})
