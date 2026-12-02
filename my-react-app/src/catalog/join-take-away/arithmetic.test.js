import test from 'node:test'
import assert from 'node:assert/strict'
import {
  EXAMPLES, GUIDED, MAX_QUANTITY, OPERATIONS, quantityLimit, result, equation, setWorkspace,
  createArithmeticQuestions, correctAnswer, optionsFor, isArithmeticAnswer, summarizeArithmetic,
} from './arithmetic.js'
import { ARITHMETIC_TEXT } from './arithmeticText.js'

function seeded(initial) {
  let value = initial
  return () => (value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 2 ** 32
}

test('the five examples teach joining, removal and what happens at zero', () => {
  assert.deepEqual(EXAMPLES.map((scenario) => equation(scenario)), [
    '3 + 2 = 5', '5 − 2 = 3', '4 + 0 = 4', '4 − 0 = 4', '4 − 4 = 0',
  ])
})

test('workspace caps the change when the starting group or operation changes', () => {
  const initial = { operation: 'join', start: 5, change: 15 }
  assert.equal(result(initial), 20)
  const take = setWorkspace(initial, { operation: 'take' })
  assert.deepEqual(take, { operation: 'take', start: 5, change: 5 })
  assert.equal(result(take), 0)
  assert.equal(result(setWorkspace(take, { start: 0 })), 0)
  assert.equal(result(setWorkspace(initial, { start: 20 })), 20)
})

test('every diagram or numeric question has one answer across all legal operands', () => {
  for (const operation of OPERATIONS) {
    for (let start = 0; start <= MAX_QUANTITY; start += 1) {
      for (let change = 0; change <= quantityLimit(start, operation); change += 1) {
        const scenario = { operation, start, change }
        const total = operation === 'join' ? start + change : start - change
        assert.equal(result(scenario), total)
        assert.ok(total >= 0 && total <= MAX_QUANTITY)
        for (const kind of ['match', 'symbolic']) {
          const question = { ...scenario, kind }
          const options = optionsFor(question)
          assert.equal(options.length, 4)
          assert.equal(new Set(options).size, 4)
          assert.equal(options.filter((option) => isArithmeticAnswer(question, option)).length, 1)
          assert.ok(options.includes(kind === 'match' ? equation(scenario) : total))
        }
      }
    }
  }
})

test('independent sets are reproducible, balanced and stay within taught ranges', () => {
  const sets = new Set()
  for (let seed = 0; seed < 100; seed += 1) {
    const questions = createArithmeticQuestions(seeded(seed))
    assert.deepEqual(questions, createArithmeticQuestions(seeded(seed)))
    assert.equal(questions.length, 8)
    for (const operation of OPERATIONS) {
      assert.deepEqual(questions.filter((question) => question.operation === operation).map(({ kind }) => kind), ['visual', 'symbolic', 'story', 'match'])
    }
    for (const question of [...questions, ...GUIDED]) {
      assert.ok(question.change >= 0 && question.change <= quantityLimit(question.start, question.operation))
      assert.ok(optionsFor(question).includes(correctAnswer(question)))
    }
    sets.add(JSON.stringify(questions))
  }
  assert.ok(sets.size > 1)
})

test('review separates first attempts and eventual accuracy by operation', () => {
  const questions = [GUIDED[0], GUIDED[1]]
  assert.deepEqual(summarizeArithmetic(questions.map((question, index) => ({
    question, first: index === 0 ? 0 : correctAnswer(question), response: correctAnswer(question),
  }))), {
    total: 2, firstCorrect: 1, finalCorrect: 2,
    byOperation: [{ operation: 'join', total: 1, firstCorrect: 0 }, { operation: 'take', total: 1, firstCorrect: 1 }],
  })
})

test('both locales define operation labels, hints, zero explanations and stage copy', () => {
  assert.deepEqual(Object.keys(ARITHMETIC_TEXT.en), Object.keys(ARITHMETIC_TEXT.bn))
  for (const locale of Object.values(ARITHMETIC_TEXT)) {
    assert.equal(locale.stages.length, 5)
    assert.equal(locale.symbols.length, 3)
    for (const operation of OPERATIONS) {
      assert.ok(locale.names[operation] && locale.hint[operation])
      assert.match(locale.word[operation](3, 0), /3.*0/)
    }
    assert.doesNotMatch(locale.explain.all(4), /[০-৯]/u)
  }
})
