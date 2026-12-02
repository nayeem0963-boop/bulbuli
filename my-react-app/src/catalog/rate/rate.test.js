import test from 'node:test'
import assert from 'node:assert/strict'
import { compareRates, generateRates, offer, RATE_EXAMPLE, rateTable, unitPrice } from './rate.js'

test('the more expensive pack can have a lower unit price and scaled packs can tie', () => {
  assert.ok(RATE_EXAMPLE.first.price < RATE_EXAMPLE.second.price)
  assert.equal(compareRates(RATE_EXAMPLE), 1)
  assert.equal(compareRates({ first: offer(3, 4), second: offer(5, 4) }), 0)
  assert.equal(compareRates({ first: RATE_EXAMPLE.second, second: RATE_EXAMPLE.first }), -1)
})

test('ratio tables keep the same unit price for singles, one pack and two packs', () => {
  for (let count = 2; count <= 6; count++) {
    for (let rate = 4; rate <= 8; rate++) {
      const rows = rateTable(offer(count, rate))
      assert.deepEqual(rows.map(({ count }) => count), [1, count, count * 2])
      assert.ok(rows.every((row) => unitPrice(row) === rate))
    }
  }
})

test('seeded practice includes both winning packs and an equal unit price', () => {
  for (const random of [() => 0, () => 0.99999]) {
    assert.deepEqual(generateRates(random), generateRates(random))
    assert.deepEqual(generateRates(random).map(compareRates), [-1, 1, 0, -1])
  }
})
