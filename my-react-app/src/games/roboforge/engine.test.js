import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blueprint, clearBuild, command, editBuild, startTest } from './engine.js'

const run = (build, actions) => actions.reduce((state, action) => command(build, state, action), startTest(build))

test('all starter blueprints can be completed using their intended routes', () => {
  for (const [id, actions, cores] of [
    ['step', ['forward', 'forward', 'forward', 'forward'], 1],
    ['jump', ['forward', 'forward', 'jump'], 1],
    ['twin', ['forward', 'forward', 'right', 'forward', 'forward'], 2],
  ]) {
    const result = run(blueprint(id), actions)
    assert.equal(result.status, 'complete', id)
    assert.equal(result.collected.length, cores)
    assert.equal(command(blueprint(id), result, 'forward'), result)
  }
})

test('editing protects the start and requires a platform for a new start', () => {
  const build = clearBuild()
  assert.equal(editBuild(build, 'erase', 3, 5).error, 'protectStart')
  assert.equal(editBuild(build, 'core', 3, 5).error, 'protectStart')
  assert.equal(editBuild(build, 'start', 1, 1).error, 'startNeedsPlatform')
  const placed = editBuild(build, 'bridge', 1, 1).build
  assert.deepEqual(editBuild(placed, 'start', 1, 1).build.start, { x: 1, z: 1 })
  const withCore = editBuild(placed, 'core', 1, 2).build
  assert.equal(editBuild(withCore, 'start', 1, 2).error, 'startNeedsPlatform')
  assert.equal(startTest(build), null)
  assert.throws(() => editBuild(build, 'cube', -1, 0))
})

test('revisiting a core does not count it twice', () => {
  const result = run(blueprint('twin'), ['forward', 'forward', 'left', 'left', 'forward', 'left', 'left', 'forward'])
  assert.equal(result.status, 'playing')
  assert.deepEqual(result.collected, ['3,3'])
})

test('missing tiles cause a fall, ramps bridge elevations and jump crosses gaps', () => {
  const empty = { ...clearBuild(), grid: { '3,5': 'cube', '0,0': 'core' } }
  assert.equal(run(empty, ['forward']).status, 'fallen')
  const ledge = { ...empty, grid: { ...empty.grid, '3,4': 'bridge' } }
  assert.equal(run(ledge, ['forward']).message, 'needsRamp')
  const ramp = editBuild(ledge, 'ramp', 3, 4).build
  assert.equal(run(ramp, ['forward']).z, 4)
  const gap = { ...empty, grid: { ...empty.grid, '3,3': 'core' } }
  assert.equal(run(gap, ['jump']).status, 'playing')
  assert.deepEqual(run(gap, ['jump']).collected, ['3,3'])
})
