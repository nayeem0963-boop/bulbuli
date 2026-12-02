// The rules of Robo Studio's "Program Bibo!" arena and its logic puzzles, kept out of the screen so they can be tested.

export const GRID = 5
export const MAX_COMMANDS = 16
export const COMMANDS = ['move', 'left', 'right', 'jump', 'beep', 'flash', 'repeat']

// x grows to the right, y grows downward. Bibo starts facing east. `needsGem`: the star only counts once the gem is collected.
export const MISSIONS = [
  { start: [0, 4], goal: [4, 4], walls: [[2, 2]], gem: [1, 1], needsGem: false },
  { start: [0, 4], goal: [4, 0], walls: [[2, 4], [2, 3], [2, 2], [2, 1]], gem: [0, 1], needsGem: false },
  { start: [0, 0], goal: [4, 4], walls: [[1, 0], [1, 1], [3, 3]], gem: [3, 1], needsGem: true },
  { start: [0, 0], goal: [4, 4], walls: [[1, 0], [1, 1], [1, 2], [3, 2], [3, 3], [3, 4]], gem: [2, 1], needsGem: false },
  { start: [2, 4], goal: [2, 0], walls: [[1, 2], [2, 2], [3, 2]], gem: [4, 2], needsGem: true },
  { start: [0, 4], goal: [4, 0], walls: [[1, 1], [1, 2], [1, 3], [3, 0], [3, 1], [3, 2], [3, 3]], gem: [2, 1], needsGem: true },
]

// Directions go clockwise as seen on screen: east, south, west, north (so "turn right" from east faces south).
export const DELTAS = [[1, 0], [0, 1], [-1, 0], [0, -1]]
export const ARROWS = ['→', '↓', '←', '↑']

export const initialPosition = (mission) => ({ x: mission.start[0], y: mission.start[1], direction: 0 })

export function move(position, command, mission, previousCommand = 'move') {
  if (command === 'repeat') {
    let repeated = { position }
    const safePrevious = previousCommand === 'repeat' ? 'move' : previousCommand
    for (let i = 0; i < 2; i += 1) {
      repeated = move(repeated.position, safePrevious, mission)
      if (repeated.blocked) break
    }
    return repeated
  }
  if (command === 'left') return { position: { ...position, direction: (position.direction + 3) % 4 } }
  if (command === 'right') return { position: { ...position, direction: (position.direction + 1) % 4 } }
  if (command !== 'move' && command !== 'jump' && command !== 'repeat') return { position }
  const delta = DELTAS[position.direction]
  let next = { ...position }
  const steps = command === 'jump' ? 2 : 1
  for (let i = 0; i < steps; i += 1) {
    const x = next.x + delta[0]
    const y = next.y + delta[1]
    if (x < 0 || x >= GRID || y < 0 || y >= GRID || mission.walls.some(([wx, wy]) => wx === x && wy === y)) return { position: next, blocked: true }
    next = { ...next, x, y }
  }
  return { position: next }
}

export const isGem = (mission, position) => mission.gem?.[0] === position.x && mission.gem?.[1] === position.y
export const isGoal = (mission, position) => mission.goal[0] === position.x && mission.goal[1] === position.y

/**
 * Runs one command. Passing over the gem collects it (also on the way through a jump or a repeat, so only the end square is checked:
 * Bibo has to stop on it). The star only counts once the gem is in hand when the mission needs it.
 */
export function stepMission(mission, state, command, previousCommand) {
  const result = move(state.position, command, mission, previousCommand)
  const gem = state.gem || isGem(mission, result.position)
  const atGoal = isGoal(mission, result.position)
  return {
    position: result.position,
    blocked: Boolean(result.blocked),
    gem,
    gemJustTaken: gem && !state.gem,
    won: atGoal && (!mission.needsGem || gem),
    needGem: atGoal && mission.needsGem && !gem,
  }
}

/** The fewest commands that win a mission (breadth-first search; null if it cannot be won within `limit` commands). */
export function missionPar(mission, limit = MAX_COMMANDS) {
  const key = (state, previous) => `${state.position.x},${state.position.y},${state.position.direction},${state.gem ? 1 : 0},${previous}`
  const start = { position: initialPosition(mission), gem: false }
  let layer = [{ state: start, previous: 'move' }]
  const seen = new Set([key(start, 'move')])
  for (let depth = 1; depth <= limit && layer.length; depth += 1) {
    const next = []
    for (const { state, previous } of layer) {
      for (const command of COMMANDS) {
        if (command === 'beep' || command === 'flash') continue
        const result = stepMission(mission, state, command, previous)
        if (result.won) return depth
        const after = { position: result.position, gem: result.gem }
        const id = key(after, command)
        if (!seen.has(id)) { seen.add(id); next.push({ state: after, previous: command }) }
      }
    }
    layer = next
  }
  return null
}

// Pattern puzzles: the picture row, three choices, the right one. The first is the original puzzle (its XP key is unchanged).
export const PUZZLES = [
  { sequence: '🌱  🌿  🌱  ?', options: ['🌿', '🌳', '🌻'], answer: '🌿' },
  { sequence: '🔴  🔵  🔴  🔵  🔴  ?', options: ['🔴', '🟢', '🔵'], answer: '🔵' },
  { sequence: '⭐  ⭐  🌙  ⭐  ⭐  ?', options: ['⭐', '🌙', '☀️'], answer: '🌙' },
  { sequence: '1  2  4  8  ?', options: ['10', '16', '12'], answer: '16' },
  { sequence: '▲  ■  ●  ▲  ■  ?', options: ['▲', '■', '●'], answer: '●' },
  { sequence: '🐣  🐥  🐤  🐣  🐥  ?', options: ['🐥', '🐤', '🐣'], answer: '🐤' },
]
/** The key used to remember that a puzzle's XP was paid (the first keeps its original name). */
export const puzzleKey = (index) => (index === 0 ? 'logic-puzzle' : `logic-puzzle-${index}`)
