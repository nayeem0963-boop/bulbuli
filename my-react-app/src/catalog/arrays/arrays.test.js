import test from 'node:test'
import assert from 'node:assert/strict'
import { arrayTotal, correctArray, generateArrays, repeatedAddition } from './arrays.js'

test('arrays preserve the total after a swap while row and column answers remain distinct', () => {
  for (let rows = 1; rows <= 5; rows++) {
    for (let perRow = 1; perRow <= 5; perRow++) {
      const problem = { rows, perRow }
      const total = arrayTotal(problem)
      assert.equal(total, arrayTotal({ rows: perRow, perRow: rows }))
      assert.deepEqual(repeatedAddition(problem).split(' + ').map(Number), Array(rows).fill(perRow))
      assert.ok(correctArray(problem, { ...problem, total }))
      assert.ok(!correctArray(problem, { ...problem, total: total + 1 }))
      assert.equal(correctArray(problem, { rows: perRow, perRow: rows, total }), rows === perRow)
    }
  }
})

test('independent questions are reproducible and bound both factors', () => {
  for (const random of [() => 0, () => 0.99999]) {
    const deck = generateArrays(random)
    assert.deepEqual(deck, generateArrays(random))
    assert.deepEqual(deck.map(({ rows }) => rows), [2, 3, 4, 5])
    assert.ok(deck.every(({ perRow }) => perRow >= 2 && perRow <= 5))
  }
})
