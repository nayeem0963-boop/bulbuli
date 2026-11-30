import test from 'node:test'
import assert from 'node:assert/strict'
import { compareNumbers, firstDifference, correctAnswer, isCorrectAnswer, createComparisonQuestions, GUIDED } from './comparison.js'
import { COMPARISON_TEXT } from './comparisonText.js'

test('compares numeric magnitude, including zero, equality and numbers with different lengths', () => {
  for (const [left, right, relation] of [[0, 0, '='], [0, 8, '<'], [10, 9, '>'], [9, 10, '<'], [99, 100, '<'], [307, 370, '<'], [999, 999, '=']]) {
    assert.equal(compareNumbers(left, right), relation)
    assert.ok(isCorrectAnswer({ kind: 'compare', values: [left, right] }, relation))
    assert.equal(isCorrectAnswer({ kind: 'compare', values: [left, right] }, ''), false)
  }
})

test('place value explanations select the highest differing digit', () => {
  assert.deepEqual(firstDifference(109, 98), { place: 100, leftDigit: 1, rightDigit: 0 })
  assert.deepEqual(firstDifference(507, 570), { place: 10, leftDigit: 0, rightDigit: 7 })
  assert.deepEqual(firstDifference(72, 79), { place: 1, leftDigit: 2, rightDigit: 9 })
  assert.equal(firstDifference(700, 700), null)
})

test('validates complete numeric ordering in both directions', () => {
  const question = { kind: 'order', values: [100, 0, 28] }
  assert.deepEqual(correctAnswer(question), [0, 28, 100])
  assert.deepEqual(correctAnswer({ ...question, descending: true }), [100, 28, 0])
  assert.ok(isCorrectAnswer(question, [0, 28, 100]))
  assert.equal(isCorrectAnswer(question, [0, 100, 28]), false)
  assert.equal(isCorrectAnswer(question, [0, 28]), false)
  assert.equal(isCorrectAnswer(question, [0, 28, 28]), false)
  assert.equal(isCorrectAnswer(question, ['0', '28', '100']), false)
})

test('independent generation is testable, varied and guarantees equality and unique ordering values', () => {
  const labels = new Set()
  for (let seed = 0; seed < 50; seed += 1) {
    const source = () => {
      let state = seed + 1
      return () => ((state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 2 ** 32)
    }
    const questions = createComparisonQuestions(source())
    assert.deepEqual(questions, createComparisonQuestions(source()))
    labels.add(JSON.stringify(questions))
    assert.equal(questions.length, 5)
    assert.ok(questions.some((q) => correctAnswer(q) === '='))
    for (const question of [...GUIDED, ...questions]) {
      assert.ok(question.values.every((value) => Number.isInteger(value) && value >= 0 && value <= 999))
      if (question.kind === 'order') assert.equal(new Set(question.values).size, question.values.length)
      assert.ok(isCorrectAnswer(question, correctAnswer(question)))
    }
  }
  assert.ok(labels.size > 1)
})

test('both locales expose conventional symbols, places and accessible numeral copy', () => {
  assert.deepEqual(Object.keys(COMPARISON_TEXT.en), Object.keys(COMPARISON_TEXT.bn))
  for (const copy of Object.values(COMPARISON_TEXT)) {
    assert.deepEqual(Object.keys(copy.names), ['<', '=', '>'])
    assert.deepEqual(Object.keys(copy.places), ['1', '10', '100'])
    assert.match(copy.dots(0), /0/)
    assert.doesNotMatch(copy.reason(copy.places[100], 4, 5), /[০-৯]/u)
  }
})
