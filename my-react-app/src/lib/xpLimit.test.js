import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// flushXp needs a browser and a server; this pins the two rules that keep limited awards from being lost
const xp = readFileSync(new URL('./xp.js', import.meta.url), 'utf8')

test('an award the server asks to delay is kept and does not hold back the other kind', () => {
  assert.match(xp, /error\.code === LIMITED_CODE\) \{\s+waiting\.add\(isKeyQuestRound\)\s+continue/)
  assert.match(xp, /!waiting\.has\(queued\.kind === 'key-quest-round'\)/)
  assert.match(xp, /if \(waiting\.size\) scheduleRetry\(\)/)
})
