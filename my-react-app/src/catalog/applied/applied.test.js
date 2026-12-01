import test from 'node:test'
import assert from 'node:assert/strict'
import { percentPractice, salePrice, saving } from './percent.js'
import { BALANCE_EXAMPLE, balancePractice, moveBalance, solution } from './balance.js'
import { CHART_MAX, chartAnswer, chartPractice } from './chart.js'

test('discounts preserve the original total as savings plus amount due', () => {
  for (const price of [100, 200, 300, 500]) {
    for (const percent of [0, 10, 20, 25, 50, 100]) {
      const problem = { price, percent }
      assert.equal(saving(problem) + salePrice(problem), price)
      assert.equal(salePrice(problem), price * (100 - percent) / 100)
    }
  }
  assert.deepEqual(percentPractice(() => 0).map(salePrice), [90, 160, 225, 200])
})

test('subtracting on both sides preserves the solution and a one-sided move changes it', () => {
  for (const problem of [BALANCE_EXAMPLE, ...balancePractice(() => 0.999)]) {
    for (let amount = 1; amount <= problem.added; amount++) {
      assert.equal(solution(moveBalance(problem, -amount, true)), solution(problem))
      assert.notEqual(solution(moveBalance(problem, -amount, false)), solution(problem))
    }
  }
  assert.deepEqual(moveBalance(BALANCE_EXAMPLE, -3, true), { added: 0, total: 5 })
})

test('bar chart reading, comparison and totals stay on a fixed valid count scale', () => {
  for (const random of [() => 0, () => 0.999]) {
    const deck = chartPractice(random)
    assert.deepEqual(deck, chartPractice(random))
    assert.ok(deck.every(({ counts }) => counts.every((count) => count >= 0 && count <= CHART_MAX)))
    assert.deepEqual(deck.map(({ kind }) => kind), ['read', 'difference', 'total', 'read'])
  }
  assert.deepEqual(chartPractice(() => 0).map(chartAnswer), [6, 3, 9, 3])
})
