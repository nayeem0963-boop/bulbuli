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
  return { x: build.start.x, z: build.start.z, direction: 0, collected: [], cores, status: 'playing', message: 'ready' }
}

const DIRECTIONS = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const elevation = (type) => type === 'ramp' || type === 'bridge' ? 1 : 0

export function command(build, state, action) {
  if (state.status !== 'playing') return state
  if (action === 'left' || action === 'right') {
    return { ...state, direction: (state.direction + (action === 'right' ? 1 : 3)) % 4, message: 'turned' }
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
    return { ...state, status: 'fallen', message: 'fallen' }
  }
  if (action === 'forward' && elevation(from) !== elevation(to) && from !== 'ramp' && to !== 'ramp') {
    return { ...state, message: 'needsRamp' }
  }
  const collected = to === 'core' && !state.collected.includes(key) ? [...state.collected, key] : state.collected
  const status = collected.length === state.cores ? 'complete' : 'playing'
  return { ...state, x, z, collected, status, message: status === 'complete' ? 'complete' : collected.length > state.collected.length ? 'collected' : 'moved' }
}
