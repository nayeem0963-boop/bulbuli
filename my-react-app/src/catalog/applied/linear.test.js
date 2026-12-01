import test from 'node:test'
import assert from 'node:assert/strict'
import { graphPoints, INPUTS, linearPractice, MAX_OUTPUT, output } from './linear.js'

test('all workspace rules map each input to a bounded point and preserve the step size', () => {
  for (const rate of [0, 1, 2, 3]) {
    for (const start of [0, 1, 2, 3]) {
      const rule = { rate, start }
      const points = graphPoints(rule)
      assert.deepEqual(points.map(([x]) => x), INPUTS)
      assert.equal(points[0][1], start)
      points.forEach(([x, y], index) => {
        assert.equal(y, output(rule, x))
        assert.ok(y >= 0 && y <= MAX_OUTPUT)
        if (index) assert.equal(y - points[index - 1][1], rate)
      })
    }
  }
})

test('seeded practice includes a starting value and a horizontal rule', () => {
  for (const random of [() => 0, () => 0.999]) {
    const deck = linearPractice(random)
    assert.deepEqual(deck, linearPractice(random))
    assert.equal(output(deck[2], 0), deck[2].start)
    assert.equal(output(deck[3], 4), 2)
  }
})
