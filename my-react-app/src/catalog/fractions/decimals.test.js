import test from 'node:test'
import assert from 'node:assert/strict'
import { decimalChoices, decimalValue, formatHundredths, generateDecimals } from './decimals.js'

test('all 100 grid states yield exact hundredths and three distinct valid answers', () => {
  for (let tenths = 0; tenths <= 9; tenths++) {
    for (let hundredths = 0; hundredths <= 9; hundredths++) {
      const problem = { tenths, hundredths }
      const value = decimalValue(problem)
      assert.equal(formatHundredths(value), `0.${tenths}${hundredths}`)
      const choices = decimalChoices(problem)
      assert.equal(new Set(choices).size, 3)
      assert.ok(choices.includes(value))
      assert.ok(choices.every((option) => option >= 0 && option <= 99))
    }
  }
})

test('seeded practice covers a trailing zero, a leading zero, and two distinct mixed digits', () => {
  for (const random of [() => 0, () => 0.99999]) {
    const deck = generateDecimals(random)
    assert.deepEqual(deck, generateDecimals(random))
    assert.equal(new Set(deck.map(decimalValue)).size, 4)
    assert.equal(deck[0].hundredths, 0)
    assert.equal(deck[1].tenths, 0)
    assert.ok(deck.slice(2).every(({ tenths, hundredths }) => tenths > 0 && hundredths > 0))
  }
})
