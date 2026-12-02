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
