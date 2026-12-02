import test from 'node:test'
import assert from 'node:assert/strict'
import { AMOUNT_EXAMPLES, compareAmounts, generateAmounts, shadedLength } from './fractionAmounts.js'

test('equal fractions can name unequal amounts, and unequal fractions can name equal amounts', () => {
  assert.deepEqual(AMOUNT_EXAMPLES.map(compareAmounts), [-1, 0])
  assert.deepEqual(AMOUNT_EXAMPLES.map(({ left, right }) => [shadedLength(left), shadedLength(right)]), [[2, 4], [2, 2]])
})

test('amount comparison remains exact for non-integer shaded lengths', () => {
  const left = { whole: 2, numerator: 1, denominator: 3 }
  const right = { whole: 4, numerator: 1, denominator: 6 }
  assert.equal(compareAmounts({ left, right }), 0)
})

test('both ends of the generated domain cover all three relationships', () => {
  for (const random of [() => 0, () => 0.99999]) {
    const deck = generateAmounts(random)
    assert.deepEqual(deck, generateAmounts(random))
    assert.deepEqual(deck.map(compareAmounts), [-1, 0, 1, 0])
  }
})
