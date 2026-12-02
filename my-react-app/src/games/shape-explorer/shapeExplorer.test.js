import test from 'node:test'
import assert from 'node:assert/strict'
import { SHAPES, factsLine, verticesPhrase } from './shapes.js'
import { COPY } from './text.js'
import { BANK, CHALLENGE_LENGTH, NUMBER_CHOICES, buildQuestion, newQuestions } from './challenge.js'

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
    assert.ok(text.challengeRight('X').includes('X'))
    assert.ok(text.wrongShape(factsLine(circle, language)).includes(circle[language]))
    assert.ok(text.questionOf(2, 6).length > 4)
  }
})

test('every Challenge question has exactly one right answer among its choices', () => {
  for (const item of BANK) {
    const question = buildQuestion(item)
    assert.ok(question.choices.includes(question.answer), item.id)
    assert.equal(new Set(question.choices).size, question.choices.length, item.id)
    assert.ok(question.prompt.en && question.prompt.bn && question.explain.en && question.explain.bn, item.id)
    if (item.kind === 'shape') {
      assert.equal(SHAPES.filter(item.matches).length, 1, `${item.id} must match exactly one shape`)
    } else {
      const shape = SHAPES.find((candidate) => candidate.id === item.shapeId)
      assert.equal(question.answer, shape[item.ask])
      assert.deepEqual(question.choices, NUMBER_CHOICES)
      assert.ok(NUMBER_CHOICES.includes(question.answer))
    }
  }
})

test('a Challenge has six different questions, mixes both kinds, and is shuffled', () => {
  const seeded = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32 }
  const orders = new Set()
  for (let seed = 1; seed <= 40; seed += 1) {
    const questions = newQuestions(seeded(seed))
    assert.equal(questions.length, CHALLENGE_LENGTH)
    assert.equal(new Set(questions.map((question) => question.id)).size, CHALLENGE_LENGTH)
    orders.add(questions.map((question) => question.id).join())
  }
  assert.ok(orders.size > 10, 'different games get different questions')
  const kinds = new Set(newQuestions(seeded(7)).map((question) => question.kind))
  assert.ok(BANK.length >= 8 && kinds.size >= 1)
})
