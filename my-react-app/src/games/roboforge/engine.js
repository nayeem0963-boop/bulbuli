export const SIZE = 7
export const TOOLS = ['cube', 'ramp', 'bridge', 'bounce', 'core', 'start', 'erase']
export const keyOf = (x, z) => `${x},${z}`

const makeGrid = (entries) => Object.fromEntries(entries.map(([x, z, type]) => [keyOf(x, z), type]))
export const BLUEPRINTS = {
  step: {
    grid: makeGrid([[3, 5, 'cube'], [3, 4, 'ramp'], [3, 3, 'bridge'], [3, 2, 'ramp'], [3, 1, 'core']]),
    start: { x: 3, z: 5 },
  },
  jump: {
    grid: makeGrid([[3, 6, 'cube'], [3, 5, 'ramp'], [3, 4, 'bounce'], [3, 1, 'core']]),
    start: { x: 3, z: 6 },
  },
  twin: {
    grid: makeGrid([[3, 5, 'cube'], [3, 4, 'cube'], [3, 3, 'core'], [4, 3, 'cube'], [5, 3, 'core']]),
    start: { x: 3, z: 5 },
  },
  // Challenges: each one practises an idea (repeating, turning, jumping gaps, planning a route).
  loop: {
    grid: makeGrid([[3, 6, 'cube'], [3, 5, 'cube'], [3, 4, 'cube'], [3, 3, 'cube'], [3, 2, 'cube'], [3, 1, 'cube'], [3, 0, 'core']]),
    start: { x: 3, z: 6 },
  },
  zigzag: {
    grid: makeGrid([[1, 6, 'cube'], [1, 5, 'cube'], [1, 4, 'cube'], [2, 4, 'cube'], [3, 4, 'cube'], [3, 3, 'cube'], [3, 2, 'cube'], [4, 2, 'cube'], [5, 2, 'core']]),
    start: { x: 1, z: 6 },
  },
  gap: {
    grid: makeGrid([[3, 6, 'cube'], [3, 5, 'cube'], [3, 3, 'cube'], [3, 1, 'core']]),
    start: { x: 3, z: 6 },
  },
  trio: {
    grid: makeGrid([[3, 5, 'cube'], [3, 4, 'cube'], [3, 3, 'core'], [2, 3, 'cube'], [1, 3, 'core'], [1, 4, 'cube'], [1, 5, 'core']]),
    start: { x: 3, z: 5 },
  },
}

export function blueprint(id) {
  const preset = BLUEPRINTS[id]
  if (!preset) throw new Error(`Unknown blueprint: ${id}`)
  return { grid: { ...preset.grid }, start: { ...preset.start }, id }
}

export function editBuild(build, tool, x, z) {
  if (!TOOLS.includes(tool) || !Number.isInteger(x) || !Number.isInteger(z) || x < 0 || z < 0 || x >= SIZE || z >= SIZE) {
    throw new Error('Invalid build tool or grid position.')
  }
  const key = keyOf(x, z)
  const isStart = x === build.start.x && z === build.start.z
  if (tool === 'start') {
    if (!build.grid[key] || build.grid[key] === 'core') return { build, error: 'startNeedsPlatform' }
    return { build: { ...build, start: { x, z }, id: 'custom' }, error: null }
  }
  if (isStart && (tool === 'erase' || tool === 'core')) return { build, error: 'protectStart' }
  const grid = { ...build.grid }
  if (tool === 'erase') delete grid[key]
  else grid[key] = tool
  return { build: { ...build, grid, id: 'custom' }, error: null }
}

export function clearBuild() {
  return { grid: { [keyOf(3, 5)]: 'cube' }, start: { x: 3, z: 5 }, id: 'custom' }
}

export function startTest(build) {
  const cores = Object.values(build.grid).filter((type) => type === 'core').length
  if (!cores) return null
  return { x: build.start.x, z: build.start.z, direction: 0, collected: [], cores, moves: 0, status: 'playing', message: 'ready' }
}

const DIRECTIONS = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const elevation = (type) => type === 'ramp' || type === 'bridge' ? 1 : 0

export function command(build, state, action) {
  if (state.status !== 'playing') return state
  const moves = (state.moves ?? 0) + 1
  if (action === 'left' || action === 'right') {
    return { ...state, moves, direction: (state.direction + (action === 'right' ? 1 : 3)) % 4, message: 'turned' }
  }
  if (action !== 'forward' && action !== 'jump') throw new Error(`Unknown command: ${action}`)
  const from = build.grid[keyOf(state.x, state.z)]
  const distance = action === 'jump' ? (from === 'bounce' ? 3 : 2) : 1
  const [dx, dz] = DIRECTIONS[state.direction]
  const x = state.x + dx * distance
  const z = state.z + dz * distance
  const key = keyOf(x, z)
  const to = build.grid[key]
  if (!to || x < 0 || z < 0 || x >= SIZE || z >= SIZE) {
    return { ...state, moves, status: 'fallen', message: 'fallen' }
  }
  if (action === 'forward' && elevation(from) !== elevation(to) && from !== 'ramp' && to !== 'ramp') {
    return { ...state, moves, message: 'needsRamp' }
  }
  const collected = to === 'core' && !state.collected.includes(key) ? [...state.collected, key] : state.collected
  const status = collected.length === state.cores ? 'complete' : 'playing'
  return { ...state, moves, x, z, collected, status, message: status === 'complete' ? 'complete' : collected.length > state.collected.length ? 'collected' : 'moved' }
}

/* ---------- stars and XP ---------- */

export const XP_FIRST_CLEAR = 25
export const XP_PER_EXTRA_STAR = 10

/** Stars for a finished route: 3 for the shortest route (or better), 2 for up to two extra moves, otherwise 1. */
export function starsFor(moves, par) {
  if (!Number.isInteger(par) || par < 1) return 1
  if (moves <= par) return 3
  if (moves <= par + 2) return 2
  return 1
}

/** XP only for starter blueprints: the first clear, and each star beyond the previous best (a replay at the same stars earns none). */
export function rewardXp(previousStars, stars) {
  if (!stars) return 0
  const first = previousStars > 0 ? 0 : XP_FIRST_CLEAR
  return first + XP_PER_EXTRA_STAR * Math.max(0, stars - Math.max(previousStars, 1))
}

const SOLVE_ACTIONS = ['forward', 'jump', 'left', 'right']

/**
 * The shortest list of commands that collects every remaining core, from the start or from any state in play
 * (breadth-first search over where the robot is, which way it faces and what it holds). null if it cannot be done.
 */
export function solve(build, from = startTest(build), limit = 200000) {
  if (!from || from.status !== 'playing') return null
  const id = (state) => `${state.x},${state.z},${state.direction},${[...state.collected].sort().join('|')}`
  const seen = new Set([id(from)])
  let layer = [{ state: from, action: null, parent: null }]
  while (layer.length && seen.size < limit) {
    const next = []
    for (const node of layer) {
      for (const action of SOLVE_ACTIONS) {
        const after = command(build, node.state, action)
        if (after.status === 'complete') {
          const path = [action]
          for (let at = node; at && at.action; at = at.parent) path.unshift(at.action)
          return path
        }
        if (after.status !== 'playing') continue
        const key = id(after)
        if (!seen.has(key)) { seen.add(key); next.push({ state: after, action, parent: node }) }
      }
    }
    layer = next
  }
  return null
}

/** The fewest commands that collect every core. null if it cannot be done. */
export function parMoves(build, limit) {
  return solve(build, startTest(build), limit)?.length ?? null
}

/** The next command that gets a robot in play closer to finishing (a hint), or null if there is no way from here. */
export function hintAction(build, state) {
  return solve(build, state)?.[0] ?? null
}

/* ---------- programs: a list of command blocks and "repeat" blocks ---------- */

export const COMMANDS = ['forward', 'left', 'right', 'jump']
export const MAX_BLOCKS = 20
export const MIN_REPEAT = 2
export const MAX_REPEAT = 9
let blockCounter = 0
const makeBlock = (type) => ({ id: ++blockCounter, type })

/** How many blocks a program has (a repeat block counts as one, plus the blocks inside it). */
export const programSize = (program) => program.reduce((sum, item) => sum + 1 + (item.type === 'repeat' ? item.body.length : 0), 0)

/** Adds a block at the end of the main program, or inside a repeat block (`target` is its id). A repeat block cannot hold another. */
export function addBlock(program, type, target = 'main') {
  if (programSize(program) >= MAX_BLOCKS) return program
  if (type === 'repeat') return target === 'main' ? [...program, { id: ++blockCounter, type: 'repeat', times: 3, body: [] }] : program
  if (!COMMANDS.includes(type)) return program
  if (target === 'main') return [...program, makeBlock(type)]
  return program.map((item) => (item.id === target && item.type === 'repeat' ? { ...item, body: [...item.body, makeBlock(type)] } : item))
}

export function removeBlock(program, id) {
  return program.filter((item) => item.id !== id).map((item) => (item.type === 'repeat' ? { ...item, body: item.body.filter((inner) => inner.id !== id) } : item))
}

export function changeRepeat(program, id, delta) {
  return program.map((item) => (item.id === id && item.type === 'repeat'
    ? { ...item, times: Math.min(MAX_REPEAT, Math.max(MIN_REPEAT, item.times + delta)) }
    : item))
}

/** The commands a program runs, in order, each with the id of the block it came from (so the screen can highlight it). */
export function flatten(program) {
  const out = []
  for (const item of program) {
    if (item.type === 'repeat') {
      for (let round = 0; round < item.times; round += 1) item.body.forEach((inner) => out.push({ action: inner.type, id: inner.id, parent: item.id }))
    } else {
      out.push({ action: item.type, id: item.id, parent: null })
    }
  }
  return out
}

/* ---------- saved builds ---------- */

export const SAVED_LIMIT = 6
const BUILD_TYPES = ['cube', 'ramp', 'bridge', 'bounce', 'core']

/** A plain copy of a build that is safe to store. */
export function serializeBuild(build) {
  return { grid: { ...build.grid }, start: { x: build.start.x, z: build.start.z } }
}

/** Checks something read from storage and returns a playable "custom" build, or null if it is not one. */
export function parseBuild(raw) {
  if (!raw || typeof raw !== 'object' || !raw.grid || typeof raw.grid !== 'object' || !raw.start) return null
  const { x, z } = raw.start
  if (!Number.isInteger(x) || !Number.isInteger(z)) return null
  const grid = {}
  for (const [key, type] of Object.entries(raw.grid)) {
    const match = /^(\d),(\d)$/.exec(key)
    if (!match || Number(match[1]) >= SIZE || Number(match[2]) >= SIZE || !BUILD_TYPES.includes(type)) return null
    grid[key] = type
  }
  const under = grid[keyOf(x, z)]
  if (!under || under === 'core') return null
  return { grid, start: { x, z }, id: 'custom' }
}
