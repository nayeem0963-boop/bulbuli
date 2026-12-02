import test from 'node:test'
import assert from 'node:assert/strict'
import { divide } from '../division/division.js'
import { EXAMPLES, generateRemainders, storyAnswer } from './remainders.js'

test('the same quotient and remainder give different answers when every item must fit', () => {
  assert.deepEqual(EXAMPLES.map(divide), [{ quotient: 3, remainder: 2 }, { quotient: 3, remainder: 2 }])
  assert.deepEqual(EXAMPLES.map(storyAnswer), [3, 4])
})

test('exact fits use the same number of boxes for both goals', () => {
  for (const kind of ['full', 'all']) {
    assert.equal(storyAnswer({ kind, divisor: 4, total: 12 }), 3)
    assert.equal(storyAnswer({ kind, divisor: 4, total: 0 }), 0)
    assert.equal(storyAnswer({ kind, divisor: 4, total: 1 }), kind === 'all' ? 1 : 0)
  }
})

test('generated practice has both goals with and without leftovers', () => {
  for (const random of [() => 0, () => 0.99999]) {
    const deck = generateRemainders(random)
    assert.deepEqual(deck, generateRemainders(random))
    assert.deepEqual(deck.map((problem) => [problem.kind, divide(problem).remainder > 0]),
      [['all', true], ['full', true], ['all', false], ['full', false]])
    for (const problem of deck) {
      const boxes = storyAnswer(problem)
      const capacity = boxes * problem.divisor
      if (problem.kind === 'all') {
        assert.ok(capacity >= problem.total)
        assert.ok(capacity - problem.divisor < problem.total)
      } else {
        assert.ok(capacity <= problem.total)
        assert.ok(capacity + problem.divisor > problem.total)
      }
    }
  }
})
