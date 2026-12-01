import test from 'node:test'
import assert from 'node:assert/strict'
import { correctDivision, divide, divisionRound, generateDivision } from './division.js'

test('sharing and grouping conserve counters and use the quotient differently', () => {
  const problem = { total: 14, divisor: 4 }
  for (const kind of ['share', 'group']) {
    for (let rounds = 0; rounds <= 3; rounds++) {
      const { counts, left, done } = divisionRound({ ...problem, kind }, rounds)
      assert.equal(counts.reduce((sum, count) => sum + count, 0) + left, 14)
      assert.equal(done, rounds === 3)
    }
  }
  assert.deepEqual(divisionRound({ ...problem, kind: 'share' }, 3), { counts: [3, 3, 3, 3], left: 2, done: true })
  assert.deepEqual(divisionRound({ ...problem, kind: 'group' }, 3), { counts: [4, 4, 4], left: 2, done: true })
})

test('both exact and remainder answers use the canonical quotient and remainder', () => {
  for (const total of [0, 3, 12, 14]) {
    const problem = { total, divisor: 4 }
    const { quotient, remainder } = divide(problem)
    assert.equal(quotient * 4 + remainder, total)
    assert.ok(remainder >= 0 && remainder < 4)
    assert.equal(correctDivision(problem, { quotient, remainder }), true)
    assert.equal(correctDivision(problem, { quotient: quotient - 1, remainder: remainder + 4 }), false)
  }
})

test('generated practice includes both interpretations with and without leftovers', () => {
  for (const random of [() => 0, () => 0.99999]) {
    const deck = generateDivision(random)
    assert.deepEqual(deck, generateDivision(random))
    assert.deepEqual(deck.map(({ kind }) => kind), ['group', 'share', 'group', 'share'])
    assert.deepEqual(deck.map((problem) => divide(problem).remainder > 0), [false, false, true, true])
  }
})
