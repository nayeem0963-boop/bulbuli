import test from 'node:test'
import assert from 'node:assert/strict'
import { area, AXES, distinctOptions, FIGURES, isSymmetric, perimeter, reflect, rulerLength, sampleQuestions } from './geometryModel.js'

test('candidate symmetry lines match reflections of the actual vertices', () => {
  const expected = { square: [true, true, true], rectangle: [true, true, false], triangle: [true, false, false], slant: [false, false, false] }
  for (const shape of Object.keys(FIGURES)) {
    assert.deepEqual(AXES.map((axis) => isSymmetric({ shape, axis })), expected[shape])
    for (const axis of AXES) {
      assert.deepEqual(FIGURES[shape].map((point) => reflect[axis](reflect[axis](point)).map((n) => n || 0)), FIGURES[shape])
    }
  }
})

test('ruler length is invariant under translation and counts the spaces between endpoints', () => {
  for (let length = 1; length <= 10; length++) {
    for (let start = 0; start <= 10 - length; start++) {
      const problem = { start, end: start + length }
      assert.equal(rulerLength(problem), length)
      const choices = distinctOptions(length, length - 1, problem.end)
      assert.equal(choices.length, 3)
      assert.equal(choices.filter((choice) => choice === length).length, 1)
    }
  }
})

test('equal perimeters can enclose different areas and grids count exactly what they depict', () => {
  const thin = { width: 5, height: 1 }
  const square = { width: 3, height: 3 }
  assert.equal(perimeter(thin), perimeter(square))
  assert.equal(area(thin), 5)
  assert.equal(area(square), 9)
  for (let width = 1; width <= 5; width++) {
    for (let height = 1; height <= 5; height++) {
      const figure = { width, height }
      const inside = area(figure)
      const around = perimeter(figure)
      assert.equal(inside, Array.from({ length: height }, () => width).reduce((sum, n) => sum + n, 0))
      assert.equal(around, width + height + width + height)
      for (const [correct, other] of [[inside, around], [around, inside]]) {
        const choices = distinctOptions(correct, width + height, other)
        assert.equal(new Set(choices).size, 3)
        assert.ok(choices.includes(correct))
      }
    }
  }
})

test('injected randomness selects one question from each group', () => {
  assert.deepEqual(sampleQuestions([[1, 2], [3, 4]], () => 0), [1, 3])
  assert.deepEqual(sampleQuestions([[1, 2], [3, 4]], () => 0.999), [2, 4])
})
