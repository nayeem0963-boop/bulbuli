import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MAX_BANK, MAX_PITCH, MAX_YAW, aimWeight, envelope, flightTargets, newFlightState, stepFlight } from './flightModel.js'

const run = (seconds, fps, make) => {
  const state = newFlightState()
  const dt = 1 / fps
  for (let t = 0; t < seconds; t += dt) stepFlight(state, make(t), dt)
  return state
}
const typing = (aimX, aimY = 3) => () => flightTargets({ flight: newFlightState(), aim: { x: aimX, y: aimY }, sinceKey: 0, sinceWord: Infinity, sinceHurt: Infinity })

test('roll, pitch and yaw never pass their limits, even for a far-away target', () => {
  for (const x of [-30, -6, 6, 30]) {
    for (const y of [-30, 0, 4, 30]) {
      const targets = flightTargets({ flight: newFlightState(), aim: { x, y }, sinceKey: 0, sinceWord: 0.3, sinceHurt: 0.2 })
      assert.ok(Math.abs(targets.roll) <= MAX_BANK + 1e-9 && Math.abs(targets.pitch) <= MAX_PITCH + 1e-9 && Math.abs(targets.yaw) <= MAX_YAW + 1e-9)
    }
  }
  assert.ok(MAX_BANK <= (20 * Math.PI) / 180, 'the bank stays under 20 degrees')
})

test('a target to the +x side banks the +x wing down (negative roll) and yaws the same way', () => {
  const t = flightTargets({ flight: newFlightState(), aim: { x: 5, y: -1 }, sinceKey: 0 })
  assert.ok(t.roll < 0 && t.yaw > 0 && t.x > 0)
  const mirror = flightTargets({ flight: newFlightState(), aim: { x: -5, y: -1 }, sinceKey: 0 })
  assert.ok(Math.abs(mirror.roll + t.roll) < 1e-9 && Math.abs(mirror.yaw + t.yaw) < 1e-9)
})

test('roll and yaw are coupled: they always have opposite signs and rise and fall together', () => {
  for (const x of [-6, -3, -1, 1, 3, 6]) {
    const t = flightTargets({ flight: newFlightState(), aim: { x, y: -1 }, sinceKey: 0 })
    assert.ok(t.roll * t.yaw < 0, `x ${x}`)
  }
})

test('the bank builds up gradually: no frame changes the roll by more than a small step', () => {
  const state = newFlightState()
  const target = flightTargets({ flight: state, aim: { x: 6, y: 2 }, sinceKey: 0 })
  let biggest = 0
  let first = 0
  for (let i = 0; i < 120; i += 1) {
    const before = state.roll
    stepFlight(state, target, 1 / 60)
    const step = Math.abs(state.roll - before)
    if (i === 0) first = step
    biggest = Math.max(biggest, step)
  }
  assert.ok(first < 0.001, `starts gently: first-frame step ${first}`) // a spring, not a snap
  assert.ok(biggest < 0.01, `largest per-frame roll step ${biggest}`) // under 0.6 degrees per frame
  assert.ok(Math.abs(state.roll) <= MAX_BANK)
})

test('damping is frame-rate independent: 30 fps and 144 fps end up in the same place', () => {
  const at = (fps) => run(0.8, fps, typing(5)).roll
  assert.ok(Math.abs(at(30) - at(144)) < 0.01, `${at(30)} vs ${at(144)}`)
})

test('auto-level: after typing stops the aircraft returns to level, centred flight', () => {
  const state = newFlightState()
  const dt = 1 / 60
  let clock = 0
  for (; clock < 1; clock += dt) stepFlight(state, flightTargets({ flight: state, aim: { x: 6, y: 3 }, sinceKey: 0 }), dt) // typing for a second
  assert.ok(Math.abs(state.roll) > 0.1)
  for (let since = 0; since < 4; since += dt) stepFlight(state, flightTargets({ flight: state, aim: { x: 6, y: 3 }, sinceKey: since }), dt) // then silence
  for (const key of ['roll', 'pitch', 'yaw', 'x', 'y']) assert.ok(Math.abs(state[key]) < 0.01, `${key} ${state[key]}`)
})

test('the aim weight is full while typing, fades smoothly and is zero after 1.4 s', () => {
  assert.equal(aimWeight(0), 1)
  assert.equal(aimWeight(0.35), 1)
  assert.equal(aimWeight(1.4), 0)
  assert.equal(aimWeight(5), 0)
  let previous = 1
  for (let t = 0.35; t <= 1.4; t += 0.01) { const w = aimWeight(t); assert.ok(w <= previous + 1e-9); previous = w }
})

test('finishing a word gives a lift and a speed impulse that peak and then settle', () => {
  const peak = flightTargets({ flight: newFlightState(), aim: null, sinceWord: 0.32 })
  const late = flightTargets({ flight: newFlightState(), aim: null, sinceWord: 3 })
  const before = flightTargets({ flight: newFlightState(), aim: null, sinceWord: -1 })
  assert.ok(peak.y > 0.4 && peak.surge > 0.8 && peak.pitch < 0)
  assert.ok(late.y < 0.01 && late.surge < 0.05)
  assert.equal(before.y, 0)
  assert.ok(Math.abs(envelope(0.4, 0.4) - 1) < 1e-9 && envelope(0, 0.4) === 0)
})

test('a missed word dips the nose briefly and nothing else', () => {
  const t = flightTargets({ flight: newFlightState(), aim: null, sinceHurt: 0.22 })
  assert.ok(t.pitch > 0.1 && t.pitch <= MAX_PITCH && t.roll === 0)
})

test('a long frame never makes a big jump', () => {
  const state = newFlightState()
  stepFlight(state, flightTargets({ flight: state, aim: { x: 6, y: 3 }, sinceKey: 0 }), 5)
  assert.ok(Math.abs(state.roll) < 0.1)
})
