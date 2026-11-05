import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BIOMES, collidersFor } from './index.js'
import { WALK_INSET } from './common.js'
import { canHop, reachableDiscs } from './reach.js'

for (const biome of Object.values(BIOMES)) {
  test(`${biome.id}: five stations, each standing on its disc`, () => {
    assert.deepEqual(biome.stations.map((s) => s.n), [1, 2, 3, 4, 5])
    for (const s of biome.stations) {
      const d = biome.discs.find((x) => x.id === s.disc)
      assert.ok(d, `station ${s.n} disc ${s.disc} exists`)
      assert.ok(Math.hypot(s.x - d.x, s.z - d.z) <= d.r - WALK_INSET - 0.4, `station ${s.n} is on the walkable part of ${d.id}`)
    }
  })

  test(`${biome.id}: every station is reachable from the spawn point with the real movement rules`, () => {
    const { reached, failed } = reachableDiscs(biome)
    for (const s of biome.stations) assert.ok(reached.has(s.disc), `station ${s.n} (${s.disc}) unreachable; failed hops ${JSON.stringify(failed)}`)
  })

  test(`${biome.id}: every link can be crossed in BOTH directions (the learner can always get back)`, () => {
    const colliders = collidersFor(biome)
    for (const [a, b] of biome.links) {
      assert.ok(canHop(colliders, a, b), `${a.id} → ${b.id}`)
      assert.ok(canHop(colliders, b, a), `${b.id} → ${a.id}`)
    }
  })

  test(`${biome.id}: ground that looks joined is joined (no invisible holes between flush pieces)`, () => {
    for (const [a, b] of biome.links) {
      if (Math.abs(a.top - b.top) > 0.04) continue
      const drawnGap = Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r
      const walkGap = drawnGap + 2 * WALK_INSET
      // either clearly separate (a visible jump) or overlapping enough to walk across
      assert.ok(drawnGap > 0.6 || walkGap <= -0.3, `${a.id}–${b.id}: drawn gap ${drawnGap.toFixed(2)}, walkable gap ${walkGap.toFixed(2)}`)
    }
  })

  test(`${biome.id}: nothing solid stands on a station or the spawn point`, () => {
    const blockers = collidersFor(biome).filter((c) => !c.walkable)
    const points = [...biome.stations, { n: 'spawn', x: biome.spawn.position[0], z: biome.spawn.position[2] }]
    for (const p of points) {
      for (const c of blockers) assert.ok(Math.hypot(p.x - c.x, p.z - c.z) > c.r + 1.0, `${c.id} blocks ${p.n}`)
    }
  })
}

test('all three wave 1 expeditions have a map', () => {
  assert.deepEqual(Object.keys(BIOMES).sort(), ['amazon', 'sahara', 'sundarbans'])
})
