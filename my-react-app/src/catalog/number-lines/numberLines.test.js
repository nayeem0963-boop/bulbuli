import test from 'node:test'
import assert from 'node:assert/strict'
import {
  STEP_SIZES, LINE_MAX, GUIDED, tickPosition, moveNumber, previewSequence, sequenceFrom,
  createNumberLineQuestions, expectedNumber, isNumberLineAnswer,
} from './numberLines.js'
import { NUMBER_LINES_TEXT } from './numberLinesText.js'

test('ticks maintain equal visual spacing on both number lines at different display widths', () => {
  for (const max of [10, LINE_MAX]) {
    for (const width of [260, 486, 900]) {
      const positions = Array.from({ length: max + 1 }, (_, n) => tickPosition(n, max, 17, 17 + width))
      assert.equal(positions[0], 17)
      assert.equal(positions[max], 17 + width)
      for (let index = 1; index < positions.length; index += 1) {
        assert.ok(Math.abs(positions[index] - positions[index - 1] - width / max) < 1e-9)
      }
    }
  }
})

test('steps in both directions move the full selected amount or stay at a boundary', () => {
  for (const size of STEP_SIZES) {
    assert.equal(moveNumber(0, size), size)
    assert.equal(moveNumber(size, -size), 0)
    assert.equal(moveNumber(size - 1, -size), size - 1)
    assert.equal(moveNumber(LINE_MAX - size + 1, size), LINE_MAX - size + 1)
    assert.equal(moveNumber(LINE_MAX - size, size), LINE_MAX)
  }
})

test('patterns reflect increasing or decreasing steps and include zero when in range', () => {
  assert.deepEqual(previewSequence(20, -10), [20, 10, 0])
  assert.deepEqual(previewSequence(0, 2, LINE_MAX, 5), [0, 2, 4, 6, 8])
  assert.deepEqual(previewSequence(0, 5), [0, 5, 10, 15])
  assert.deepEqual(previewSequence(0, -1), [0])
  assert.deepEqual(sequenceFrom(15, -5), [15, 10, 5, 0])
  assert.equal(expectedNumber({ kind: 'missing', start: 3, delta: 2, blank: 1 }), 5)
})

test('generated questions cover all objectives and determine each missing term from a visible adjacent pair', () => {
  const observed = new Set()
  for (let seed = 0; seed < 60; seed += 1) {
    const rng = () => {
      let value = seed + 1
      return () => (value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 2 ** 32
    }
    const questions = createNumberLineQuestions(rng())
    assert.deepEqual(questions, createNumberLineQuestions(rng()))
    assert.deepEqual(questions.map(({ kind }) => kind), GUIDED.map(({ kind }) => kind))
    observed.add(JSON.stringify(questions))
    for (const question of [...GUIDED, ...questions]) {
      const expected = expectedNumber(question)
      assert.ok(Number.isInteger(expected) && expected >= 0 && expected <= 99)
      if (question.kind === 'move') assert.ok(expected <= LINE_MAX)
      if (question.blank !== undefined) {
        const terms = sequenceFrom(question.start, question.delta)
        const index = terms.findIndex((_, i) => i < terms.length - 1 && i !== question.blank && i + 1 !== question.blank)
        assert.notEqual(index, -1)
        assert.equal(terms[index] + (question.blank - index) * (terms[index + 1] - terms[index]), expected)
      }
      assert.ok(isNumberLineAnswer(question, String(expected)))
      assert.equal(isNumberLineAnswer(question, String(expected + 1)), false)
    }
  }
  assert.ok(observed.size > 1)
})

test('exact numeral answers accept zero and reject empty or non-whole-number input', () => {
  const question = { kind: 'find', target: 0 }
  assert.ok(isNumberLineAnswer(question, '0'))
  for (const value of ['', '0.0', '-0', '০', ' 0', null, 0]) assert.equal(isNumberLineAnswer(question, value), false)
})

test('both locales describe equal intervals, positions and feedback using standard digits', () => {
  assert.deepEqual(Object.keys(NUMBER_LINES_TEXT.en), Object.keys(NUMBER_LINES_TEXT.bn))
  for (const copy of Object.values(NUMBER_LINES_TEXT)) {
    assert.equal(copy.stages.length, 5)
    assert.match(copy.line(10), /0/)
    assert.match(copy.marker(4), /4/)
    assert.doesNotMatch(copy.explainPattern(-2, [6, 4, 2, 0]), /[০-৯]/u)
    assert.ok(copy.unknownMarker(0))
  }
})
