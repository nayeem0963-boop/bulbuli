import test from 'node:test'
import assert from 'node:assert/strict'
import { SHAPES, factsLine, verticesPhrase } from './shapes.js'
import { COPY } from './text.js'

test('every shape has one corner marker per vertex, inside the drawing', () => {
  for (const shape of SHAPES) {
    assert.equal(shape.points.length, shape.vertices, shape.id)
    for (const [x, y] of shape.points) assert.ok(x >= 0 && x <= 120 && y >= 0 && y <= 100, `${shape.id} corner ${x},${y}`)
  }
})

test('Mochi can describe every shape in English and Bangla', () => {
  for (const language of ['en', 'bn']) {
    for (const shape of SHAPES) {
      const line = factsLine(shape, language)
      assert.ok(line.includes(shape[language]), `${shape.id} ${language}`)
      assert.ok(line.length > shape[language].length + 5)
    }
  }
  assert.match(factsLine(SHAPES[0], 'en'), /no corners/)
  assert.match(factsLine(SHAPES[1], 'en'), /3 sides and 3 corners/)
  assert.match(factsLine(SHAPES[1], 'bn'), /৩টি বাহু আর ৩টি কোণা/)
  assert.equal(verticesPhrase(SHAPES[0], 'en'), 'no vertices')
  assert.equal(verticesPhrase(SHAPES[4], 'bn'), '৫টি শীর্ষবিন্দু')
})

test('English and Bangla copy have the same keys, and the spoken feedback names the shape', () => {
  assert.deepEqual(Object.keys(COPY.en).sort(), Object.keys(COPY.bn).sort())
  const triangle = SHAPES[1]
  const circle = SHAPES[0]
  for (const language of ['en', 'bn']) {
    const text = COPY[language]
    assert.ok(text.placedRight(triangle, text.triangles).includes(triangle[language]))
    assert.ok(text.placedWrong(circle).includes(circle[language]))
    assert.ok(text.challengeRight(triangle).includes(triangle[language]))
    assert.ok(text.challengeWrong(circle).includes(circle[language]))
  }
  assert.match(COPY.en.challengeWrong(circle), /no vertices/)
})
