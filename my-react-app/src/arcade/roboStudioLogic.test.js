import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ARROWS, MAX_COMMANDS, MISSIONS, PUZZLES, initialPosition, missionPar, puzzleKey, stepMission } from './roboStudioLogic.js'

test('every mission can be won within the block limit', () => {
  assert.equal(MISSIONS.length, 6)
  MISSIONS.forEach((mission, index) => {
    const par = missionPar(mission)
    assert.ok(Number.isInteger(par) && par <= MAX_COMMANDS, `mission ${index + 1} has a route (${par})`)
  })
})

test('missions that need the gem cannot be won without it', () => {
  const mission = MISSIONS[2]
  assert.equal(mission.needsGem, true)
  const atGoal = { position: { x: 4, y: 3, direction: 1 }, gem: false } // one step above the goal, facing down (south)
  const result = stepMission(mission, atGoal, 'move', 'move')
  assert.equal(result.won, false)
  assert.equal(result.needGem, true)
  const withGem = stepMission(mission, { ...atGoal, gem: true }, 'move', 'move')
  assert.equal(withGem.won, true)
})

test('stopping on the gem collects it, and an optional gem does not block the star', () => {
  const optional = MISSIONS[0]
  assert.equal(optional.needsGem, false)
  const near = { position: { x: 0, y: 1, direction: 0 }, gem: false } // left of the gem at (1,1), facing east
  const taken = stepMission(optional, near, 'move', 'move')
  assert.equal(taken.gem, true)
  assert.equal(taken.gemJustTaken, true)
  assert.equal(stepMission(optional, taken, 'move', 'move').gemJustTaken, false)
  const goalSide = { position: { x: 3, y: 4, direction: 0 }, gem: false }
  assert.equal(stepMission(optional, goalSide, 'move', 'move').won, true)
})

test('walls block, and a start position is on the grid', () => {
  MISSIONS.forEach((mission) => {
    const start = initialPosition(mission)
    assert.ok(!mission.walls.some(([x, y]) => x === start.x && y === start.y))
    assert.ok(!mission.walls.some(([x, y]) => x === mission.goal[0] && y === mission.goal[1]))
    assert.ok(!mission.walls.some(([x, y]) => x === mission.gem[0] && y === mission.gem[1]))
  })
  const blocked = stepMission(MISSIONS[0], { position: { x: 1, y: 2, direction: 0 }, gem: false }, 'move', 'move')
  assert.equal(blocked.blocked, true)
})

test('puzzles each have one right answer among their choices, and the first keeps its old XP key', () => {
  PUZZLES.forEach((puzzle) => {
    assert.equal(puzzle.options.filter((option) => option === puzzle.answer).length, 1)
    assert.equal(new Set(puzzle.options).size, 3)
  })
  assert.equal(puzzleKey(0), 'logic-puzzle')
  assert.equal(puzzleKey(2), 'logic-puzzle-2')
  assert.equal(new Set(PUZZLES.map((_, index) => puzzleKey(index))).size, PUZZLES.length)
})

test('turning right goes clockwise on the screen, turning left goes the other way', () => {
  const mission = MISSIONS[0]
  const east = { x: 2, y: 3, direction: 0 }
  const right = stepMission(mission, { position: east, gem: false }, 'right', 'move').position
  assert.equal(ARROWS[right.direction], '↓') // east -> south
  const back = stepMission(mission, { position: right, gem: false }, 'right', 'move').position
  assert.equal(ARROWS[back.direction], '←')
  const left = stepMission(mission, { position: east, gem: false }, 'left', 'move').position
  assert.equal(ARROWS[left.direction], '↑') // east -> north
  assert.equal(stepMission(mission, { position: right, gem: false }, 'move', 'move').position.y, 4) // south is down the screen
})

import { BEAT_PRESETS, TEMPOS, countNotes, emptyBeat, escapeHtml, hasPixels, pageHtml, pageRewards, paintPixels, parseBeat } from './roboStudioLogic.js'

test('the page builder escapes words and earns each reward for the right page', () => {
  assert.equal(escapeHtml('<b>"Hi" & bye</b>'), '&lt;b&gt;&quot;Hi&quot; &amp; bye&lt;/b&gt;')
  assert.equal(pageHtml([]), '<body>\n</body>')
  assert.equal(pageHtml([{ tag: 'h1', text: 'A <b>' }, { tag: 'p', text: 'x' }]), '<body>\n  <h1>A &lt;b&gt;</h1>\n  <p>x</p>\n</body>')
  assert.deepEqual(pageRewards([{ tag: 'p', text: 'hi' }]), [])
  assert.deepEqual(pageRewards([{ tag: 'h1', text: '   ' }]), [])
  assert.deepEqual(pageRewards([{ tag: 'h1', text: 'Hi' }]).map((r) => r.key), ['web-builder'])
  assert.deepEqual(pageRewards([{ tag: 'h1', text: 'Hi' }, { tag: 'p', text: 'a' }, { tag: 'button', text: 'Go' }]).map((r) => [r.key, r.xp]), [['web-builder', 10], ['web-builder-page', 15]])
})

test('beats: presets are 4 x 8, storage is checked, and speeds get faster', () => {
  Object.values(BEAT_PRESETS).forEach((beat) => { assert.equal(parseBeat(beat) !== null, true); assert.ok(countNotes(beat) > 6) })
  assert.equal(countNotes(emptyBeat()), 0)
  assert.equal(parseBeat([[true]]), null)
  assert.equal(parseBeat(null), null)
  assert.equal(parseBeat(emptyBeat().map((row) => row.map(() => 1))), null)
  assert.ok(TEMPOS.slow > TEMPOS.normal && TEMPOS.normal > TEMPOS.fast)
})

test('pixel mirror paints both sides of the face, and erase clears them', () => {
  const blank = Array.from({ length: 8 }, () => Array(8).fill(false))
  const one = paintPixels(blank, 1, 2, 'draw', false)
  assert.equal(one[2][1], true)
  assert.equal(one[2][6], false)
  const both = paintPixels(blank, 1, 2, 'draw', true)
  assert.deepEqual([both[2][1], both[2][6]], [true, true])
  assert.deepEqual([paintPixels(both, 1, 2, 'draw', true)[2][1], paintPixels(both, 1, 2, 'draw', true)[2][6]], [false, false])
  assert.deepEqual([paintPixels(both, 6, 2, 'erase', true)[2][1], paintPixels(both, 6, 2, 'erase', true)[2][6]], [false, false])
  assert.equal(hasPixels(blank), false)
  assert.equal(hasPixels(both), true)
})
