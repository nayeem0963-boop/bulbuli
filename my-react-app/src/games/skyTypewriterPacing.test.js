import assert from 'node:assert/strict'
import test from 'node:test'
import { SKY_TYPEWRITER_CONFIG as C } from './skyTypewriterConfig.js'
import { createPacer, pacingFor, wpmOf } from './skyTypewriterPacing.js'

/** Plays `words` words of `length` letters, each typed in `seconds`, with one word waiting at a time. */
function play(pacer, { words, length = 5, seconds, accuracyPercent = 100 }) {
  for (let i = 0; i < words; i += 1) {
    const spawnedAt = pacer.clock
    for (let t = 0; t < seconds; t += 0.05) pacer.tick(0.05, { crowd: 1, hasWord: true, accuracyPercent })
    pacer.noteActivity()
    pacer.recordWord({ length, spawnedAt })
  }
}

test('wpmOf uses 5 letters a word', () => {
  assert.equal(wpmOf(5, 1), 60)
  assert.equal(Math.round(wpmOf(5, 3)), 20)
})

test('the start pace is comfortable for ~20-25 WPM: a word crosses in 12+ seconds and the gap is 3+ seconds', () => {
  const pacer = createPacer()
  assert.equal(pacer.paceWpm, C.pacing.startWpm)
  assert.ok(43 / pacer.speed > 12, `crossing ${43 / pacer.speed}`)
  assert.ok(pacer.spawnInterval > 3 && pacer.spawnInterval < 5)
})

test('a beginner at ~15 WPM slows the game down and widens the spawn gap', () => {
  const pacer = createPacer()
  const startSpeed = pacer.speed
  const startGap = pacer.spawnInterval
  play(pacer, { words: 10, length: 5, seconds: 4 }) // 15 WPM
  assert.ok(pacer.rollingWpm < 18)
  assert.ok(pacer.paceWpm < C.pacing.startWpm - 3)
  assert.ok(pacer.speed < startSpeed)
  assert.ok(pacer.spawnInterval > startGap)
  assert.ok(pacer.paceWpm >= C.pacing.minWpm)
})

test('relief (crowded sky) widens spawns by up to 25% and eases speed by up to 20%, smoothly', () => {
  const calm = createPacer()
  const crowded = createPacer()
  const gap0 = calm.spawnInterval
  for (let i = 0; i < 100; i += 1) {
    calm.tick(0.05, { crowd: 1, hasWord: false })
    crowded.tick(0.05, { crowd: 5, hasWord: true })
    crowded.noteActivity() // keep the player active so only the crowd matters
  }
  const widen = crowded.spawnInterval / calm.spawnInterval
  assert.ok(widen > 1.15 && widen <= 1.26, `widen ${widen}`)
  assert.ok(crowded.speed < calm.speed && crowded.speed >= calm.speed * 0.79)
  assert.ok(Math.abs(calm.spawnInterval - gap0) < 0.01)
  // eases back when the crowd clears
  for (let i = 0; i < 400; i += 1) crowded.tick(0.05, { crowd: 0, hasWord: false })
  assert.ok(crowded.relief < 0.05)
})

test('a miss eases the game off at once and does not make the next misses cost more', () => {
  const pacer = createPacer()
  const before = pacer.paceWpm
  assert.equal(pacer.takeMiss({ warmUp: true }), false)
  assert.ok(pacer.paceWpm < before)
  assert.equal(pacer.relief, 1)
})

test('after a feather is lost, misses are shielded for the recovery window only', () => {
  const pacer = createPacer()
  assert.equal(pacer.takeMiss(), false) // costs a feather
  assert.equal(pacer.invulnerable, true)
  assert.equal(pacer.takeMiss(), true) // same moment: free
  for (let t = 0; t < C.feathers.recoverySeconds + 0.2; t += 0.05) pacer.tick(0.05)
  assert.equal(pacer.invulnerable, false)
  assert.equal(pacer.takeMiss(), false) // costs again
})

test('a steady, accurate 40+ WPM typist ramps the pace up gradually', () => {
  const pacer = createPacer()
  const speeds = []
  for (let round = 0; round < 8; round += 1) {
    play(pacer, { words: 5, length: 5, seconds: 1.5 }) // 40 WPM
    speeds.push(pacer.speed)
  }
  assert.ok(pacer.rollingWpm > 35)
  assert.ok(pacer.paceWpm > 35, `pace ${pacer.paceWpm}`)
  assert.ok(pacer.speed > createPacer().speed * 1.5)
  assert.ok(speeds.every((value, i) => i === 0 || value >= speeds[i - 1] - 1e-9), 'speed only rises while the typist keeps up')
  assert.ok(pacer.paceWpm <= C.pacing.maxWpm)
})

test('sloppy typing does not trigger the ramp-up', () => {
  const careful = createPacer()
  const sloppy = createPacer()
  play(careful, { words: 25, seconds: 1.5, accuracyPercent: 98 })
  play(sloppy, { words: 25, seconds: 1.5, accuracyPercent: 70 })
  assert.ok(sloppy.paceWpm < careful.paceWpm)
})

test('going quiet with a word on screen lowers the pressure, and it recovers when typing resumes', () => {
  const pacer = createPacer()
  play(pacer, { words: 10, seconds: 2 }) // 30 WPM
  const busy = pacer.paceWpm
  for (let i = 0; i < 20 * 20; i += 1) pacer.tick(0.05, { crowd: 1, hasWord: true }) // 20 seconds without a key
  assert.ok(pacer.paceWpm < busy - 5, `${busy} -> ${pacer.paceWpm}`)
  assert.ok(pacer.paceWpm >= C.pacing.minWpm - 1e-9)
  play(pacer, { words: 8, seconds: 2 })
  assert.ok(pacer.paceWpm > C.pacing.minWpm + 5)
})

test('waiting for the next spawn is not counted as slow typing', () => {
  const pacer = createPacer()
  for (let i = 0; i < 6; i += 1) {
    for (let t = 0; t < 5; t += 0.05) pacer.tick(0.05, { hasWord: false }) // sky empty for 5 s
    const spawnedAt = pacer.clock
    for (let t = 0; t < 1.5; t += 0.05) pacer.tick(0.05, { hasWord: true })
    pacer.recordWord({ length: 5, spawnedAt })
  }
  assert.ok(pacer.rollingWpm > 35)
})

test('only the most recent words count towards the rolling WPM', () => {
  const pacer = createPacer()
  play(pacer, { words: 10, seconds: 6 }) // slow
  play(pacer, { words: C.pacing.windowWords, seconds: 1.5 }) // then fast
  assert.ok(pacer.rollingWpm > 35)
})

test('long words wait until the pace has built up', () => {
  const pacer = createPacer()
  assert.equal(pacer.maxMinWordLength(8), 5) // a beginner never has to face 8+ letter words only
  assert.equal(pacer.maxMinWordLength(3), 3)
  play(pacer, { words: 40, seconds: 1.4 })
  assert.equal(pacer.maxMinWordLength(8), 8)
})

test('speed and spawn gap stay within sane bounds and the scenery factor follows the pace', () => {
  const pacer = createPacer()
  assert.ok(Math.abs(pacer.sceneryFactor - 1) < 1e-9)
  play(pacer, { words: 60, seconds: 1 })
  assert.ok(pacer.speed <= C.pacing.speed.max)
  assert.ok(pacer.spawnInterval >= C.pacing.spawn.minSeconds)
  assert.ok(pacer.sceneryFactor > 1 && pacer.sceneryFactor <= C.pacing.scenery.maxFactor)
})

test('tick survives long and invalid frame times', () => {
  const pacer = createPacer()
  pacer.tick(5, { crowd: 0 })
  pacer.tick(-1)
  pacer.tick(Number.NaN)
  assert.ok(Number.isFinite(pacer.speed) && Number.isFinite(pacer.spawnInterval))
  assert.ok(pacer.clock <= 0.1 + 1e-9)
})

test('Free Practice starts gentler than Challenge and Relaxed is slower than Normal', () => {
  const challenge = createPacer(pacingFor('challenge'))
  const relaxed = createPacer(pacingFor('practice', 'relaxed'))
  const normal = createPacer(pacingFor('practice', 'normal'))
  assert.ok(relaxed.speed < normal.speed + 1e-9 && relaxed.speed < challenge.speed)
  assert.ok(relaxed.spawnInterval > challenge.spawnInterval)
  assert.ok(Math.abs(relaxed.sceneryFactor - 1) < 1e-9, 'the scenery starts at its base speed in every profile')
  assert.equal(pacingFor('challenge'), C.pacing)
  assert.equal(pacingFor('practice', 'unknown').startWpm, C.practice.speeds[C.practice.defaultSpeed].startWpm)
})

test('the Relaxed / Normal toggle changes the pace mid-run', () => {
  const pacer = createPacer(pacingFor('practice', 'relaxed'))
  const relaxedSpeed = pacer.speed
  pacer.configure(pacingFor('practice', 'normal'))
  assert.ok(pacer.speed > relaxedSpeed)
  pacer.configure(pacingFor('practice', 'relaxed'))
  assert.ok(Math.abs(pacer.speed - relaxedSpeed) < 1e-9)
})
