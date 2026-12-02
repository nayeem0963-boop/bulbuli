import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  BLUEPRINTS, MAX_BLOCKS, MAX_REPEAT, addBlock, blueprint, changeRepeat, clearBuild, command, editBuild, flatten, parMoves, programSize,
  SAVED_LIMIT, hintAction, parseBuild, solve, removeBlock, rewardXp, serializeBuild, startTest, starsFor,
} from './engine.js'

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

test('the shortest route for each starter blueprint is found, and stars follow the moves used', () => {
  assert.deepEqual(Object.keys(BLUEPRINTS).slice(0, 3).map((id) => parMoves(blueprint(id))), [2, 2, 3])
  assert.equal(parMoves(clearBuild()), null)
  assert.deepEqual([4, 5, 6, 7, 20].map((moves) => starsFor(moves, 4)), [3, 2, 2, 1, 1])
  assert.equal(starsFor(2, 4), 3)
})

test('XP is paid once per blueprint, then only for extra stars', () => {
  assert.equal(rewardXp(0, 1), 25)
  assert.equal(rewardXp(0, 3), 45)
  assert.equal(rewardXp(3, 3), 0)
  assert.equal(rewardXp(1, 3), 20)
  assert.equal(rewardXp(2, 1), 0)
  assert.equal(rewardXp(0, 0), 0)
})

test('moves are counted for every command, including turns and blocked moves', () => {
  const build = blueprint('step')
  const state = run(build, ['right', 'left', 'forward'])
  assert.equal(state.moves, 3)
  assert.equal(startTest(build).moves, 0)
})

test('programs: blocks go into the main list or a repeat block, and repeat unrolls', () => {
  let program = addBlock([], 'forward')
  program = addBlock(program, 'repeat')
  const repeat = program[1]
  program = addBlock(program, 'left', repeat.id)
  program = addBlock(program, 'jump', repeat.id)
  assert.equal(addBlock(program, 'repeat', repeat.id), program)
  assert.equal(programSize(program), 4)
  program = changeRepeat(program, repeat.id, 1)
  assert.deepEqual(flatten(program).map((step) => step.action), ['forward', 'left', 'jump', 'left', 'jump', 'left', 'jump', 'left', 'jump'])
  assert.equal(changeRepeat(changeRepeat(program, repeat.id, -9), repeat.id, -9)[1].times, 2)
  assert.equal(changeRepeat(program, repeat.id, 50)[1].times, MAX_REPEAT)
  const inner = program[1].body[0].id
  assert.equal(removeBlock(program, inner)[1].body.length, 1)
  assert.equal(removeBlock(program, repeat.id).length, 1)
})

test('a program cannot grow past the block limit, and a program can finish a blueprint', () => {
  let program = []
  for (let i = 0; i < MAX_BLOCKS + 5; i += 1) program = addBlock(program, 'forward')
  assert.equal(programSize(program), MAX_BLOCKS)
  const steps = flatten([{ id: 1, type: 'repeat', times: 4, body: [{ id: 2, type: 'forward' }] }])
  const result = steps.reduce((state, step) => command(blueprint('step'), state, step.action), startTest(blueprint('step')))
  assert.equal(result.status, 'complete')
})

test('every challenge can be completed, and the loop lane rewards a repeat block', () => {
  for (const id of Object.keys(BLUEPRINTS)) {
    const par = parMoves(blueprint(id))
    assert.ok(Number.isInteger(par) && par >= 2, `${id} has a shortest route`)
  }
  assert.equal(Object.keys(BLUEPRINTS).length, 7)
  const steps = flatten([{ id: 1, type: 'repeat', times: 6, body: [{ id: 2, type: 'forward' }] }])
  const done = steps.reduce((state, step) => command(blueprint('loop'), state, step.action), startTest(blueprint('loop')))
  assert.equal(done.status, 'complete')
  assert.equal(starsFor(2, parMoves(blueprint('loop'))), 3) // a repeat block is two blocks
  assert.equal(starsFor(6, parMoves(blueprint('loop'))), 1) // six separate forward blocks are not
  const gap = ['forward', 'jump', 'jump'].reduce((state, action) => command(blueprint('gap'), state, action), startTest(blueprint('gap')))
  assert.equal(gap.status, 'complete')
  const trio = startTest(blueprint('trio'))
  assert.equal(trio.cores, 3)
})

test('saved builds are checked before they are loaded', () => {
  const saved = serializeBuild(blueprint('twin'))
  assert.deepEqual(parseBuild(JSON.parse(JSON.stringify(saved))).grid, blueprint('twin').grid)
  assert.equal(parseBuild(saved).id, 'custom')
  assert.equal(parseBuild(null), null)
  assert.equal(parseBuild({ grid: { '9,9': 'cube' }, start: { x: 9, z: 9 } }), null)
  assert.equal(parseBuild({ grid: { '1,1': 'lava' }, start: { x: 1, z: 1 } }), null)
  assert.equal(parseBuild({ grid: { '1,1': 'core' }, start: { x: 1, z: 1 } }), null)
  assert.equal(parseBuild({ grid: { '1,1': 'cube' }, start: { x: 2, z: 2 } }), null)
  assert.equal(parseBuild({ grid: { '1,1': 'cube' }, start: { x: '1', z: 1 } }), null)
  assert.equal(SAVED_LIMIT, 6)
})

test('hints: the solver returns a route that really finishes, and a hint from the middle of a round', () => {
  for (const id of Object.keys(BLUEPRINTS)) {
    const route = solve(blueprint(id))
    const done = route.reduce((state, action) => command(blueprint(id), state, action), startTest(blueprint(id)))
    assert.equal(done.status, 'complete', id)
    assert.equal(route.length, parMoves(blueprint(id)))
  }
  const build = blueprint('twin')
  const start = startTest(build)
  const first = hintAction(build, start)
  assert.ok(['forward', 'jump'].includes(first))
  const middle = command(build, command(build, start, 'forward'), 'forward') // on the first core, facing north
  assert.equal(middle.collected.length, 1)
  assert.equal(hintAction(build, middle), 'right') // the second core is to the east
  assert.equal(hintAction(build, { ...start, status: 'fallen' }), null)
  assert.equal(solve(clearBuild()), null)
})
