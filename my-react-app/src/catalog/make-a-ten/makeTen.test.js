import test from 'node:test'
import assert from 'node:assert/strict'
import { totalValue } from '../place-value/placeValue.js'
import { EXAMPLES, makeTenModel, generateMakeTen, makeTenOptions, makeTenAnswer } from './makeTen.js'
import { MAKE_TEN_TEXT } from './makeTenText.js'

test('the worked example distinguishes adding from bundling', () => {
  assert.deepEqual(makeTenModel(EXAMPLES[0]), {
    initial: [0, 2, 7], joined: [0, 2, 12], grouped: [0, 3, 2],
  })
})

test('bundling conserves the sum and every legal question has one correct choice', () => {
  for (let start = 11; start < 90; start += 1) {
    for (let add = Math.max(1, 10 - start % 10); add <= 9; add += 1) {
      const { initial, joined, grouped } = makeTenModel({ start, add })
      assert.equal(totalValue(joined) - totalValue(initial), add)
      assert.equal(totalValue(grouped), start + add)
      assert.equal(grouped[1], initial[1] + 1)
      assert.equal(grouped[2], joined[2] - 10)
      for (const kind of ['ones', 'total']) {
        const question = { start, add, kind }
        const options = makeTenOptions(question)
        assert.equal(new Set(options).size, 4)
        assert.equal(options.filter((option) => option === makeTenAnswer(question)).length, 1)
      }
    }
  }
})

test('independent practice is seeded, varied, within two digits and balanced', () => {
  const seeded = (initial) => {
    let value = initial
    return () => (value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 2 ** 32
  }
  const sets = new Set()
  for (let seed = 0; seed < 80; seed += 1) {
    const rows = generateMakeTen(seeded(seed))
    assert.deepEqual(rows, generateMakeTen(seeded(seed)))
    assert.equal(rows.length, 6)
    assert.equal(rows.filter(({ kind }) => kind === 'ones').length, 3)
    assert.equal(new Set(rows.map(({ start }) => start)).size, rows.length)
    assert.ok(rows.every(({ start, add }) => start + add < 100 && start % 10 + add >= 10 && add < 10))
    sets.add(JSON.stringify(rows))
  }
  assert.ok(sets.size > 1)
})

test('both locales explain the exchange and provide the same five lesson steps', () => {
  assert.deepEqual(Object.keys(MAKE_TEN_TEXT.en), Object.keys(MAKE_TEN_TEXT.bn))
  for (const copy of Object.values(MAKE_TEN_TEXT)) {
    assert.equal(copy.stages.length, 5)
    assert.match(copy.explanation(12, 3, 2, 32), /12.*32/)
    assert.doesNotMatch(copy.explanation(12, 3, 2, 32), /[০-৯]/u)
  }
})
