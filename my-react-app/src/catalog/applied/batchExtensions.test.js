import test from 'node:test'
import assert from 'node:assert/strict'
import { divisionChoices, divisionPractice, splitDivision } from './partialQuotients.js'
import { volume, volumePractice } from './measurement.js'
import { decimalExamples, decimalLabel, decimalPractice, decimalRegroup, decimalResult, mixedAnswer, mixedChoices, mixedParts, mixedPractice } from './numberExtensions.js'

test('partial quotients agree with division and leave a bounded remainder', () => {
  assert.deepEqual(splitDivision({ total:156, divisor:4 }), { large:30, small:9, quotient:39, remainder:0 })
  for (let total = 10; total < 1000; total++) {
    for (let divisor = 2; divisor <= 9; divisor++) {
      const problem = { total, divisor }
      const { large, small, quotient, remainder } = splitDivision(problem)
      assert.equal(large % 10, 0)
      assert.ok(small < 10)
      assert.ok(remainder >= 0 && remainder < divisor)
      assert.equal(divisor * quotient + remainder, total)
      const choices = divisionChoices(problem)
      assert.equal(new Set(choices).size, 3)
      assert.ok(choices.includes(`${quotient}:${remainder}`))
    }
  }
  assert.equal(divisionPractice(() => 0).at(-1).check, true)
})

test('volume is the tile count across all layers', () => {
  for (const problem of [...volumePractice(() => 0), ...volumePractice(() => 0.999)]) {
    const cells = Array.from({ length:problem.layers }, () => Array(problem.width * problem.depth).fill(1)).flat()
    assert.equal(volume(problem), cells.length)
  }
})

test('mixed forms preserve value and offer distinct choices', () => {
  for (const problem of [...mixedPractice(() => 0), ...mixedPractice(() => 0.999)]) {
    const { whole,left } = mixedParts(problem)
    assert.equal(whole * problem.denominator + left, problem.numerator)
    assert.ok(left >= 0 && left < problem.denominator)
    assert.equal(new Set(mixedChoices(problem)).size, 3)
  }
  assert.equal(mixedAnswer({ numerator:7, denominator:4 }), '1 3/4')
  assert.equal(mixedAnswer({ numerator:8, denominator:4 }), '2')
})

test('decimal regrouping preserves hundredths and handles carrying and borrowing', () => {
  const value = ([ones,tenths,hundredths]) => 100*ones + 10*tenths + hundredths
  for (const problem of [...decimalExamples, ...decimalPractice(() => 0), ...decimalPractice(() => 0.999)]) {
    const [trade, result] = decimalRegroup(problem)
    assert.equal(value(result), decimalResult(problem))
    assert.equal(value(trade), problem.operation === '+' ? decimalResult(problem) : problem.start)
    assert.ok(result.every((digit) => digit >= 0 && digit < 10))
  }
  assert.deepEqual(decimalRegroup(decimalExamples[2]), [[0,9,14],[0,6,8]])
  assert.equal(decimalLabel(decimalResult(decimalExamples[0])), '1.13')
})
