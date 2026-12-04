import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pickSpawnPosition, wordScale } from './wordField.js'

const rng = (seed) => {
  let a = seed
  return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 }
}

test('far words are drawn bigger and shrink to their true size as they arrive', () => {
  const far = wordScale(34)
  const middle = wordScale(20)
  const near = wordScale(6)
  assert.ok(far > middle && middle > near, `${far} > ${middle} > ${near}`)
  assert.equal(near, 1)
  assert.ok(far > 1.4 && far < 2.2)
  // sizes never jump: a small step in depth is a small change in size
  for (let z = 36; z > 0; z -= 0.5) assert.ok(Math.abs(wordScale(z) - wordScale(z - 0.5)) < 0.2, `smooth at ${z}`)
})

test('a word that has just spawned grows in instead of popping in', () => {
  const born = wordScale(36)
  const grown = wordScale(30)
  assert.ok(born < grown)
  assert.ok(born > 0.5 && born < 1.2)
})

test('a new word avoids the ones still far away, as seen from the camera', () => {
  const xRange = [-6, 6]
  const yRange = [-0.5, 4]
  const existing = [{ position: { x: 0, y: 1.5, z: 34 }, completed: false }]
  let overlapped = 0
  let plain = 0
  for (let seed = 1; seed <= 200; seed += 1) {
    const chosen = pickSpawnPosition(existing, xRange, yRange, 36, rng(seed))
    const random = rng(seed)
    const naive = { x: xRange[0] + random() * 12, y: yRange[0] + random() * 4.5 }
    const gap = (p) => Math.hypot(((p.x / 41) - 0) * 1.6, (p.y + 1) / 41 - 2.5 / 39)
    if (gap(chosen) < gap(naive)) overlapped += 1
    else plain += 1
    assert.ok(chosen.x >= xRange[0] && chosen.x <= xRange[1] && chosen.y >= yRange[0] && chosen.y <= yRange[1] && chosen.z === 36)
  }
  assert.ok(plain >= 195, `the chosen spot is at least as far from the other word as a blind pick (${plain} of 200)`)
})

test('with nothing else in the sky any spot is fine, and finished or near words are ignored', () => {
  const free = pickSpawnPosition([], [-6, 6], [-0.5, 4], 36, rng(3))
  assert.ok(Number.isFinite(free.x) && Number.isFinite(free.y))
  const ignored = [
    { position: { x: 0, y: 1, z: 36 }, completed: true },
    { position: { x: 0, y: 1, z: 5 }, completed: false },
  ]
  const a = pickSpawnPosition(ignored, [-6, 6], [-0.5, 4], 36, rng(9))
  const b = pickSpawnPosition([], [-6, 6], [-0.5, 4], 36, rng(9))
  assert.deepEqual(a, b)
})

test('a completed pill pulses up, then shrinks away, without jumping', async () => {
  const { popScale, POP_DURATION } = await import('./wordField.js')
  assert.equal(popScale(0), 1)
  assert.equal(popScale(1), 0)
  assert.ok(popScale(0.3) > 1.3 && POP_DURATION < 0.6)
  let previous = popScale(0)
  for (let p = 0.01; p <= 1; p += 0.01) {
    const next = popScale(p)
    assert.ok(next >= 0 && Math.abs(next - previous) < 0.08, `smooth at ${p}`)
    previous = next
  }
})
