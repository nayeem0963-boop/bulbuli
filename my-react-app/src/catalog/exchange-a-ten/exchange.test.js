import test from 'node:test'
import assert from 'node:assert/strict'
import { digitsFor, totalValue } from '../place-value/placeValue.js'
import { EXAMPLES, GUIDED, tradeTen, removeOnes, expectedAnswer, createQuestions, answerOptions, isCorrect, summarize } from './exchange.js'
import { EXCHANGE_TEXT } from './exchangeText.js'

test('one ten becomes ten ones without changing value, then the removed ones reduce the total', () => {
  for (let start = 10; start <= 99; start += 1) {
    const blocks = digitsFor(start)
    const after = tradeTen(blocks)
    assert.deepEqual(after, [0, blocks[1] - 1, blocks[2] + 10])
    assert.equal(totalValue(after), start)
    assert.equal(tradeTen(after), after)
    for (let remove = 1; remove <= 9; remove += 1) {
      assert.equal(totalValue(removeOnes(after, remove)), start - remove)
    }
  }
  const zero = digitsFor(0)
  assert.equal(tradeTen(zero), zero)
  assert.equal(removeOnes(zero, 1), zero)
  assert.equal(removeOnes(zero, -1), zero)
})

test('worked examples and option sets match the diagram or subtraction', () => {
  assert.deepEqual(EXAMPLES.map((example) => expectedAnswer(example)), [25, 34, 45])
  for (let start = 10; start <= 99; start += 1) {
    for (let remove = start % 10 + 1; remove <= 9; remove += 1) {
      for (const kind of ['ones', 'difference']) {
        const question = { start, remove, kind }
        const options = answerOptions(question)
        assert.equal(new Set(options).size, 4)
        assert.equal(options.filter((option) => isCorrect(question, option)).length, 1)
        assert.equal(expectedAnswer(question), kind === 'ones' ? start % 10 + 10 : start - remove)
      }
    }
  }
})

test('independent questions are varied and reproducible and always require one exchange', () => {
  const seeded = (initial) => {
    let value = initial
    return () => (value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 2 ** 32
  }
  const sets = new Set()
  for (let i = 0; i < 80; i += 1) {
    const questions = createQuestions(seeded(i))
    assert.deepEqual(questions, createQuestions(seeded(i)))
    assert.equal(questions.length, 6)
    assert.equal(questions.filter((question) => question.kind === 'ones').length, 3)
    assert.equal(new Set(questions.map(({ start }) => start)).size, 6)
    assert.ok(questions.some(({ start }) => start % 10 === 0))
    assert.ok(questions.every(({ start, remove }) => start >= 10 && start <= 99 && remove <= 9 && remove > start % 10))
    sets.add(JSON.stringify(questions))
  }
  assert.ok(sets.size > 1)
})

test('review retains first attempts and both locales describe value conservation', () => {
  const question = GUIDED[0]
  assert.deepEqual(summarize([{ question, first: 2, answer: 12 }]), { total: 1, first: 0, final: 1 })
  assert.deepEqual(Object.keys(EXCHANGE_TEXT.en), Object.keys(EXCHANGE_TEXT.bn))
  for (const copy of Object.values(EXCHANGE_TEXT)) {
    assert.equal(copy.stages.length, 5)
    assert.match(copy.explainTrade(3, 2, 32, 12), /12/)
    assert.doesNotMatch(copy.explainTrade(3, 2, 32, 12), /[০-৯]/u)
  }
})
