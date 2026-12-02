import test from 'node:test'
import assert from 'node:assert/strict'
import { BASE_RATIO, batchRatio, equivalentRatio, generateRatios } from './ratio.js'

test('multiplying both bead counts preserves the ratio but adding one of each does not', () => {
  for (let batches = 1; batches <= 4; batches++) {
    const pack = batchRatio(BASE_RATIO, batches)
    assert.equal(equivalentRatio(BASE_RATIO, pack), true)
    assert.equal(equivalentRatio(BASE_RATIO, pack.map((count) => count + 1)), false)
  }
  assert.deepEqual(batchRatio(BASE_RATIO, 2), [4, 6])
  assert.equal(equivalentRatio([1, 3], [3, 1]), false)
})

test('seeded practice mixes scaled ratios, additive changes, and reversed order', () => {
  for (const random of [() => 0, () => 0.99999]) {
    const deck = generateRatios(random)
    assert.deepEqual(deck, generateRatios(random))
    assert.deepEqual(deck.map(({ base, candidate }) => equivalentRatio(base, candidate)), [true, false, true, false])
  }
})
