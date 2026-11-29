import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { BIOMES, collidersFor } from '../biomes/index.js'
import { scatterAmazon } from './amazonScatter.js'
import { AMAZON_FAUNA, AMAZON_FAUNA_KINDS, flightAt, roamAt, roamLoop, GAITS } from './amazonFauna.js'

const biome = BIOMES.amazon
const fauna = biome.fauna
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

test('Amazon wildlife uses low-poly procedural geometry and ships no GLB assets', () => {
  assert.deepEqual([...AMAZON_FAUNA_KINDS].sort(), Object.keys(AMAZON_FAUNA).sort())
  const forestKinds = Object.keys(AMAZON_FAUNA).filter((kind) => !AMAZON_FAUNA[kind].gallery)
  assert.deepEqual([...new Set(fauna.map((animal) => animal.type))].sort(), forestKinds.sort())
  for (const kind of forestKinds) assert.ok(fauna.filter((animal) => animal.type === kind).length >= 2, `more than one ${kind}`)
  assert.ok(fauna.length >= 25)
  for (const id of ['sundarbans', 'sahara']) assert.equal(BIOMES[id].fauna, undefined)
  const rendering = readFileSync(new URL('./AmazonModel.jsx', import.meta.url), 'utf8')
  assert.match(rendering, /sphereGeometry|cylinderGeometry|coneGeometry/)
  assert.doesNotMatch(rendering, /useLoader|useGLTF|GLTFLoader|\.glb|fetch\(/)
  const assets = new URL('../assets/', import.meta.url)
  assert.ok(!existsSync(assets) || readdirSync(assets).every((file) => !file.endsWith('.glb')))
  const canvas = readFileSync(new URL('../ExpeditionCanvas.jsx', import.meta.url), 'utf8')
  assert.ok(canvas.includes('{biome.fauna ? <AmazonFauna fauna={biome.fauna} /> : null}'))
})

test('Amazon wildlife colliders match the authored map data', () => {
  const colliders = collidersFor(biome)
  fauna.forEach((animal, i) => {
    const collider = colliders.find((item) => item.id === `fauna-${i}`)
    if (!animal.solid) return assert.equal(collider, undefined, `${animal.type} is not solid`)
    assert.equal(collider.x, animal.x)
    assert.equal(collider.z, animal.z)
    assert.equal(collider.r, animal.solid.r)
    assert.equal(collider.walkable, false)
    assert.ok(Math.abs(collider.top - (animal.y + animal.solid.top)) < 1e-9)
  })
})

test('Amazon wildlife stays clear of stations, paths, trees and other animals', () => {
  const trees = scatterAmazon(biome).filter((item) => ['emergent', 'canopy', 'subcanopy'].includes(item.kind))
  const floor = biome.discs.find((disc) => disc.id === 'floor')
  for (const animal of fauna.filter((item) => !item.fly && !item.roam)) {
    const radius = animal.solid?.r ?? 0.1
    const disc = biome.discs.filter((item) => apart(animal, item) + radius <= item.r && Math.abs(item.top - animal.y) < 1e-9)
    assert.ok(disc.length, `${animal.type} stands on a disc at its height`)
    for (const station of biome.stations) assert.ok(apart(animal, station) - radius >= 1.2, `${animal.type} clears station ${station.n}`)
    if (animal.y === 0) {
      assert.ok(apart(animal, floor) + radius < floor.r - 1 || disc[0].id !== 'floor')
      assert.ok(apart(animal, { x: biome.spawn.position[0], z: biome.spawn.position[2] }) - radius > 2.5)
      for (const tree of trees) assert.ok(apart(animal, tree) > radius + 0.9 * tree.scale)
      for (const prop of biome.props) if (prop.block) assert.ok(apart(animal, prop) > prop.block + radius)
      for (const [from, to] of biome.links) {
        const dx = to.x - from.x, dz = to.z - from.z
        const t = Math.max(0, Math.min(1, ((animal.x - from.x) * dx + (animal.z - from.z) * dz) / (dx * dx + dz * dz || 1)))
        assert.ok(Math.hypot(animal.x - from.x - dx * t, animal.z - from.z - dz * t) > radius + 0.8)
      }
    }
  }
})

test('Amazon flyers and roamers follow smooth, closed paths', () => {
  assert.ok(GAITS.walk && GAITS.trot && GAITS.hop)
  for (const animal of fauna.filter((item) => item.fly)) {
    for (let time = 0; time < 60; time += 3.7) {
      const point = flightAt(animal.fly, time)
      assert.ok(Math.abs(Math.hypot(point.x - animal.fly.x, point.z - animal.fly.z) - animal.fly.r) < 1e-9)
      assert.ok(Math.abs(point.y - animal.fly.y) <= 0.19)
    }
  }
  const roamers = fauna.filter((animal) => animal.roam)
  assert.ok(roamers.length >= 12)
  for (const animal of roamers) {
    const period = (2 * Math.PI * (animal.roam.rx + animal.roam.rz) / 2) / animal.roam.speed
    const first = roamAt(animal.roam, 1.3), end = roamAt(animal.roam, 1.3 + period)
    assert.ok(Math.hypot(first.x - end.x, first.z - end.z) < 1e-6)
    for (let time = 0; time < period; time += period / 40) {
      const point = roamAt(animal.roam, time), next = roamAt(animal.roam, time + 0.01)
      assert.ok(Math.hypot(next.x - point.x, next.z - point.z) / 0.01 < animal.roam.speed * 1.7)
      assert.ok(point.walk > 0.2 && point.walk <= 1.0001)
    }
  }
  for (const [index, animal] of roamers.entries()) for (const other of roamers.slice(index + 1)) {
    for (const a of roamLoop(animal.roam, 24)) for (const b of roamLoop(other.roam, 24)) assert.ok(apart(a, b) > 0.9)
  }
})
