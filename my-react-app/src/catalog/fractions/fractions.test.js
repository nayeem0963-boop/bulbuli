import test from 'node:test'
import assert from 'node:assert/strict'
import { compareFractions, generateFractions, splitFraction } from './fractions.js'

test('splitting equal parts preserves the represented fraction, including zero and the whole', () => {
  for (let denominator = 2; denominator <= 5; denominator++) {
    for (let numerator = 0; numerator <= denominator; numerator++) {
      const fraction = { numerator, denominator }
      for (const factor of [2, 3]) {
        const split = splitFraction(fraction, factor)
        assert.equal(split.numerator, numerator * factor)
        assert.equal(split.denominator, denominator * factor)
        assert.equal(compareFractions(fraction, split), 0)
      }
    }
  }
})

test('comparison uses exact products even when numerators or denominators differ', () => {
  const oneHalf = { numerator: 1, denominator: 2 }
  assert.equal(compareFractions(oneHalf, { numerator: 2, denominator: 3 }), -1)
  assert.equal(compareFractions(oneHalf, { numerator: 2, denominator: 5 }), 1)
  assert.equal(compareFractions(oneHalf, { numerator: 2, denominator: 4 }), 0)
})

test('generated items include all three relations and both fraction bars remain valid', () => {
  for (const random of [() => 0, () => 0.99999]) {
    const deck = generateFractions(random)
    assert.deepEqual(deck, generateFractions(random))
    assert.deepEqual(deck.map(({ left, right }) => compareFractions(left, right)), [0, -1, 1, 0])
    assert.ok(deck.flatMap(({ left, right }) => [left, right]).every(({ numerator, denominator }) => numerator >= 0 && numerator <= denominator))
  }
})
