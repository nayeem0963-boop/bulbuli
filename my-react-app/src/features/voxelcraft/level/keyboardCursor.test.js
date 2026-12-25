import test from 'node:test'
import assert from 'node:assert/strict'
import { CURSOR_START, cursorIntent, cursorTarget, describeCell, moveCursor } from './keyboardCursor.js'
import { addBlock } from './levelOps.js'
import { GRID_MAX, GRID_MIN, MAX_HEIGHT, createEmptyLevel } from './levelSchema.js'

test('keys map to intents; shortcut keys are left alone', () => {
  assert.equal(cursorIntent('ArrowUp'), 'move')
  assert.equal(cursorIntent('PageDown'), 'move')
  assert.equal(cursorIntent('Enter'), 'place')
  assert.equal(cursorIntent('Backspace'), 'erase')
  for (const key of ['Tab', ' ', 'e', 'b', 'm', 'p', '1', 'z']) assert.equal(cursorIntent(key), null, key)
})

test('the cursor stays inside the plot and height limits', () => {
  let cell = CURSOR_START
  for (let i = 0; i < 40; i++) cell = moveCursor(cell, 'ArrowRight')
  for (let i = 0; i < 40; i++) cell = moveCursor(cell, 'ArrowUp')
  for (let i = 0; i < 40; i++) cell = moveCursor(cell, 'PageUp')
  assert.deepEqual(cell, { x: GRID_MAX, y: MAX_HEIGHT - 1, z: GRID_MIN })
  assert.deepEqual(moveCursor(CURSOR_START, 'PageDown'), CURSOR_START)
  assert.deepEqual(moveCursor(CURSOR_START, 'r'), { x: 0, y: 1, z: 0 })
})

test('arrows follow the camera in quarter turns', () => {
  const up = (azimuth) => moveCursor(CURSOR_START, 'ArrowUp', azimuth)
  assert.deepEqual(up(Math.PI / 4), { x: 0, y: 0, z: -1 }) // default camera
  assert.deepEqual(up(Math.PI / 2), { x: -1, y: 0, z: 0 })
  assert.deepEqual(up(Math.PI), { x: 0, y: 0, z: 1 })
  assert.deepEqual(up(-Math.PI / 2), { x: 1, y: 0, z: 0 })
  assert.deepEqual(moveCursor(CURSOR_START, 'ArrowRight', Math.PI / 2), { x: 0, y: 0, z: -1 })
})

test('descriptions and targets reflect what is in the cell', () => {
  const level = addBlock(createEmptyLevel(), { type: 'SPAWN', x: 0, y: 0, z: 0 })
  assert.equal(describeCell(level, CURSOR_START, 'PLATFORM'), 'x 0, z 0, height 0: Spawn block.')
  assert.equal(describeCell(level, { x: 1, y: 2, z: 0 }, 'PLATFORM'), 'x 1, z 0, height 2: empty.')
  assert.equal(cursorTarget(level, CURSOR_START, { mode: 'build', blockType: 'PLATFORM' }).valid, false)
  assert.equal(cursorTarget(level, CURSOR_START, { mode: 'erase', blockType: 'PLATFORM' }).action, 'erase')
})
