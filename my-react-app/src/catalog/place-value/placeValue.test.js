import test from 'node:test'
import assert from 'node:assert/strict'
import {
  EMPTY_BLOCKS, totalValue, changeBlock, exchangeBlocks, digitsFor, expandedForm,
  createPlaceQuestions, expectedAnswer, isPlaceAnswer,
} from './placeValue.js'
import { PLACE_TEXT } from './placeValueText.js'

test('place value, internal zero and expanded form agree throughout 0–999', () => {
  assert.equal(expandedForm(0), '0')
  assert.deepEqual(digitsFor(203), [2, 0, 3])
  assert.equal(expandedForm(203), '200 + 3')
  for (let n = 0; n <= 999; n += 1) assert.equal(totalValue(digitsFor(n)), n)
})

test('adding and removing each denomination respects zero and 999', () => {
  for (const [index, place] of [100, 10, 1].entries()) {
    assert.equal(changeBlock(EMPTY_BLOCKS, index, -1), EMPTY_BLOCKS)
    const added = changeBlock(EMPTY_BLOCKS, index, 1)
    assert.equal(totalValue(added), place)
    assert.deepEqual(changeBlock(added, index, -1), EMPTY_BLOCKS)
    const maximum = [9, 9, 9]
    assert.equal(changeBlock(maximum, index, 1), maximum)
  }
})

test('both exchanges conserve total value and need at least ten blocks', () => {
  const blocks = [2, 10, 19]
  const tens = exchangeBlocks(blocks, 2)
  const hundreds = exchangeBlocks(tens, 1)
  assert.deepEqual(tens, [2, 11, 9])
  assert.deepEqual(hundreds, [3, 1, 9])
  assert.equal(totalValue(hundreds), totalValue(blocks))
  assert.equal(totalValue(tens), totalValue(blocks))
  assert.equal(exchangeBlocks(hundreds, 2), hundreds)
  assert.equal(exchangeBlocks(hundreds, 1), hundreds)
})

test('generated questions cover all four objectives and mark only exact answers', () => {
  for (const sample of [0, .11, .37, .6, .999]) {
    const questions = createPlaceQuestions(() => sample)
    assert.deepEqual(questions, createPlaceQuestions(() => sample))
    assert.deepEqual(questions.map(({ kind }) => kind), ['position', 'blocks', 'build', 'expanded'])
    for (const question of questions) {
      assert.ok(question.value >= 0 && question.value <= 999)
      assert.ok(isPlaceAnswer(question, expectedAnswer(question)))
      assert.equal(isPlaceAnswer(question, null), false)
    }
  }
  assert.equal(isPlaceAnswer({ kind: 'position', value: 205, place: 1 }, 0), true)
  assert.equal(isPlaceAnswer({ kind: 'position', value: 205, place: 1 }, '0'), false)
  assert.equal(isPlaceAnswer({ kind: 'expanded', value: 406 }, '400 + 6'), true)
})

test('both locales provide stage, instructional and feedback copy with standard digits', () => {
  assert.deepEqual(Object.keys(PLACE_TEXT.en), Object.keys(PLACE_TEXT.bn))
  for (const copy of Object.values(PLACE_TEXT)) {
    assert.equal(copy.stages.length, 5)
    assert.equal(Object.keys(copy.retry).length, 4)
    assert.match(copy.total(0, '0'), /0/)
    assert.doesNotMatch(copy.total(999, '900 + 90 + 9'), /[০-৯]/u)
  }
})
