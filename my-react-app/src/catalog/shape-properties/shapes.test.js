import test from 'node:test'
import assert from 'node:assert/strict'
import { classify, countRightCorners, generateShapeQuestions, SHAPES } from './shapes.js'

test('squares belong to the rectangle family and slanted or tapered examples do not', () => {
  assert.deepEqual(Object.values(SHAPES).map(classify), ['triangle', 'triangle', 'rectangle', 'rectangle', 'other', 'other'])
  assert.equal(countRightCorners(SHAPES.square), 4)
  assert.equal(countRightCorners(SHAPES.slant), 0)
})

test('a turn preserves the side count and right corners of every lesson polygon', () => {
  for (const points of Object.values(SHAPES)) {
    // This integer transform rotates each point by 45° and scales uniformly.
    const turned = points.map(([x, y]) => [x - y, x + y])
    assert.equal(countRightCorners(turned), countRightCorners(points))
    assert.equal(classify(turned), classify(points))
  }
})

test('practice uses four distinct figures across all three families and bounded seeded angles', () => {
  for (const random of [() => 0, () => 0.99999]) {
    const deck = generateShapeQuestions(random)
    assert.deepEqual(deck, generateShapeQuestions(random))
    assert.equal(new Set(deck.map(({ shape }) => shape)).size, 4)
    assert.deepEqual(new Set(deck.map(({ shape }) => classify(SHAPES[shape]))), new Set(['triangle', 'rectangle', 'other']))
    assert.ok(deck.every(({ angle }) => angle >= 15 && angle <= 180))
  }
})
