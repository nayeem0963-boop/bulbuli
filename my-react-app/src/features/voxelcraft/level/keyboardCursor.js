import { BLOCK_TYPES } from './blockTypes.js'
import { blockAt, canPlace } from './levelOps.js'
import { GRID_MAX, GRID_MIN, MAX_HEIGHT } from './levelSchema.js'

/**
 * Pure logic for the Build Studio's keyboard cursor (the keyboard counterpart of placement.js).
 * It only picks cells and words; placing and erasing go through the same editor actions as the mouse.
 */
export const CURSOR_START = Object.freeze({ x: 0, y: 0, z: 0 })

// [dx, dz] on screen with the camera looking toward -z
const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
const HEIGHT = { PageUp: 1, PageDown: -1, r: 1, R: 1, f: -1, F: -1 }

/** What a key does with the viewport focused: 'move' | 'place' | 'erase' | null (not ours). */
export function cursorIntent(key) {
  if (key in ARROWS || key in HEIGHT) return 'move'
  if (key === 'Enter') return 'place'
  if (key === 'Delete' || key === 'Backspace') return 'erase'
  return null
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

/**
 * The cell a movement key leads to, clamped to the plot. `azimuth` is the camera's orbit angle,
 * snapped to quarter turns so the arrows keep matching the screen after the view is rotated.
 */
export function moveCursor(cell, key, azimuth = 0) {
  let [dx, dz] = ARROWS[key] ?? [0, 0]
  // the small offset settles the exact 45° tie of the default camera
  const turns = ((Math.round(azimuth / (Math.PI / 2) - 0.001) % 4) + 4) % 4
  for (let i = 0; i < turns; i++) [dx, dz] = [dz, -dx]
  return {
    x: clamp(cell.x + dx, GRID_MIN, GRID_MAX),
    y: clamp(cell.y + (HEIGHT[key] ?? 0), 0, MAX_HEIGHT - 1),
    z: clamp(cell.z + dz, GRID_MIN, GRID_MAX),
  }
}

export const whereText = ({ x, y, z }) => `x ${x}, z ${z}, height ${y}`

/** Spoken description of the cursor cell: position, what is there, and any block limit. */
export function describeCell(level, cell, blockType) {
  const block = blockAt(level, cell)
  if (block) return `${whereText(cell)}: ${BLOCK_TYPES[block.type].label} block.`
  const check = canPlace(level, cell, blockType)
  return `${whereText(cell)}: empty.${check.ok ? '' : ` ${check.reason}.`}`
}

/** The cursor as a placement target (same shape as placement.js), for the preview and readout. */
export function cursorTarget(level, cell, { mode, blockType }) {
  if (mode === 'erase') {
    return blockAt(level, cell)
      ? { action: 'erase', cell, valid: true }
      : { action: 'place', cell, valid: false, reason: 'Nothing to delete' }
  }
  const check = canPlace(level, cell, blockType)
  return check.ok ? { action: 'place', cell, valid: true } : { action: 'place', cell, valid: false, reason: check.reason }
}
