import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blueprint } from './engine.js'
import { loadSavedBuilds, storeSavedBuilds } from './savedBuilds.js'
import { soundFor } from './sound.js'

const fakeStorage = (initial = {}) => {
  const data = new Map(Object.entries(initial))
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => { data.set(key, value) }, data }
}

test('saved builds round-trip per player and ignore damaged data', () => {
  const storage = fakeStorage()
  const list = [{ id: 'a', name: 'My build 1', build: blueprint('twin') }]
  assert.equal(storeSavedBuilds('p1', list, storage), true)
  const loaded = loadSavedBuilds('p1', storage)
  assert.equal(loaded.length, 1)
  assert.deepEqual(loaded[0].build.grid, blueprint('twin').grid)
  assert.deepEqual(loadSavedBuilds('p2', storage), [])
  assert.deepEqual(loadSavedBuilds('', storage), [])
  const broken = fakeStorage({ 'bulbuli-roboforge-builds.guest': '{not json' })
  assert.deepEqual(loadSavedBuilds('guest', broken), [])
  const bad = fakeStorage({ 'bulbuli-roboforge-builds.guest': JSON.stringify([{ id: 'x', name: 'n', build: { grid: { '1,1': 'lava' }, start: { x: 1, z: 1 } } }, 5, null]) })
  assert.deepEqual(loadSavedBuilds('guest', bad), [])
  const full = { getItem: () => null, setItem: () => { throw new Error('full') } }
  assert.equal(storeSavedBuilds('p1', list, full), false)
})

test('each command picks the right sound', () => {
  assert.equal(soundFor('forward', { status: 'playing', message: 'moved' }), 'step')
  assert.equal(soundFor('left', { status: 'playing', message: 'turned' }), 'turn')
  assert.equal(soundFor('jump', { status: 'playing', message: 'moved' }), 'jump')
  assert.equal(soundFor('forward', { status: 'playing', message: 'needsRamp' }), 'bonk')
  assert.equal(soundFor('forward', { status: 'playing', message: 'collected' }), 'collect')
  assert.equal(soundFor('jump', { status: 'fallen', message: 'fallen' }), 'fall')
  assert.equal(soundFor('forward', { status: 'complete', message: 'complete' }), 'win')
})
