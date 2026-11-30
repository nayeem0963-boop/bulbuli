import test from 'node:test'
import assert from 'node:assert/strict'
import { MAX_COUNT, GUIDED_COUNTS, createIndependentQuestions, isCountingAnswer, summarizeCounting } from './counting.js'
import { COUNTING_TEXT } from './countingText.js'

function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
}

test('independent questions begin within 1–5, then include zero and larger distinct counts', () => {
  const sequences = new Set()
  for (let seed = 1; seed <= 50; seed += 1) {
    const questions = createIndependentQuestions(seeded(seed))
    assert.equal(questions.length, 5)
    assert.equal(new Set(questions).size, 5)
    assert.ok(questions.every((count) => Number.isInteger(count) && count >= 0 && count <= MAX_COUNT))
    assert.ok(questions.slice(0, 2).every((count) => count >= 1 && count <= 5))
    assert.ok(questions.slice(2).includes(0))
    assert.ok(questions.slice(2).every((count) => count === 0 || count >= 6))
    assert.deepEqual(questions, createIndependentQuestions(seeded(seed)))
    sequences.add(questions.join(','))
  }
  assert.ok(sequences.size > 1)
  assert.ok(GUIDED_COUNTS.every((count) => count >= 1 && count <= 5))
})

test('only the exact numeric visible count is accepted, including zero', () => {
  for (let count = 0; count <= MAX_COUNT; count += 1) {
    for (let answer = 0; answer <= MAX_COUNT; answer += 1) {
      assert.equal(isCountingAnswer(count, answer), count === answer)
    }
  }
  assert.equal(isCountingAnswer(0, '0'), false)
  assert.equal(isCountingAnswer(0, null), false)
  assert.equal(isCountingAnswer(-1, -1), false)
  assert.equal(isCountingAnswer(11, 11), false)
  assert.equal(isCountingAnswer(1.5, 1.5), false)
})

test('review summarizes only submitted answers from the current attempt', () => {
  assert.deepEqual(summarizeCounting([]), { correct: 0, total: 0 })
  assert.deepEqual(summarizeCounting([{ count: 0, answer: 0 }, { count: 5, answer: 4 }]), { correct: 1, total: 2 })
})

test('both locales cover five lesson steps and use standard numerals in feedback and reviews', () => {
  const { en, bn } = COUNTING_TEXT
  assert.deepEqual(Object.keys(bn), Object.keys(en))
  for (const copy of [en, bn]) {
    assert.equal(copy.stages.length, 5)
    assert.ok(copy.stages.every(Boolean))
    assert.ok(copy.apple && copy.collection && copy.empty)
    for (const line of [copy.step(1), copy.total(0), copy.right(4), copy.independentResult(3, 5), copy.answerReview(1, 0, 2)]) {
      assert.match(line, /[0-9]/)
      assert.doesNotMatch(line, /[০-৯]/u)
    }
  }
})
