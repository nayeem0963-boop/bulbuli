import test from 'node:test'
import assert from 'node:assert/strict'
import { correctAnswer, generateInverseQuestions, GUIDED, inverse, result } from './inverse.js'

test('the inverse of addition and subtraction returns to the starting number', () => {
  assert.equal(result(GUIDED[0]), 32)
  assert.equal(result(GUIDED[1]), 36)
  for (const problem of GUIDED) {
    const check = inverse(problem.operation)
    const total = result(problem)
    assert.equal(result({ start: total, change: problem.change, operation: check }), problem.start)
    assert.equal(correctAnswer(problem, { operation: problem.operation, total, check }), true)
    assert.equal(correctAnswer(problem, { operation: check, total, check }), false)
    assert.equal(correctAnswer(problem, { operation: problem.operation, total: total + 1, check }), false)
    assert.equal(correctAnswer(problem, { operation: problem.operation, total, check: problem.operation }), false)
  }
})

test('generated decks are deterministic with injected randomness and contain distinct valid mixed stories', () => {
  for (const edge of [0, 0.9999]) {
    const deck = generateInverseQuestions(() => edge)
    assert.deepEqual(deck, generateInverseQuestions(() => edge))
    assert.deepEqual(deck.map(({ operation }) => operation), ['−', '+', '−', '+'])
    assert.equal(new Set(deck.map(({ start }) => start)).size, 4)
    for (const problem of deck) {
      const total = result(problem)
      assert.ok(total >= 0 && total <= 99)
      assert.equal(result({ start: total, change: problem.change, operation: inverse(problem.operation) }), problem.start)
    }
  }
})

test('both locales describe the base-ten model using standard digits', async () => {
  const { INVERSE_TEXT } = await import('./inverseText.js')
  for (const copy of Object.values(INVERSE_TEXT)) {
    assert.match(copy.blocks(2, 7, 27), /2.*7.*27/)
    assert.match(copy.story(GUIDED[0]), /27.*5/)
  }
})
