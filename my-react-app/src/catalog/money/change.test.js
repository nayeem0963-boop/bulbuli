import test from 'node:test'
import assert from 'node:assert/strict'
import { changeChoices, changeDue, changePieces, changePractice, countUp, DENOMINATIONS } from './change.js'

test('change matches both the count-up jumps and denomination total, including exact payment', () => {
  assert.deepEqual(countUp({ price: 27, paid: 50 }), [3, 20])
  assert.deepEqual(changePieces(23), [20, 2, 1])
  assert.deepEqual(changePieces(0), [])
  for (let price = 1; price <= 50; price++) {
    const problem = { price, paid: 50 }
    const due = changeDue(problem)
    assert.equal(countUp(problem).reduce((sum, value) => sum + value, 0), due)
    assert.equal(changePieces(due).reduce((sum, value) => sum + value, 0), due)
    assert.ok(changePieces(due).every((value) => DENOMINATIONS.includes(value)))
    assert.equal(new Set(changeChoices(problem)).size, 3)
    assert.ok(changeChoices(problem).includes(due))
  }
})

test('practice generation gives valid prices, includes exact payment and is reproducible', () => {
  for (const random of [() => 0, () => 0.9999]) {
    const deck = changePractice(random)
    assert.deepEqual(deck, changePractice(random))
    assert.ok(deck.slice(0, 3).every((problem) => changeDue(problem) > 0))
    assert.equal(changeDue(deck.at(-1)), 0)
  }
})
