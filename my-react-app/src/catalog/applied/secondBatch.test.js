import test from 'node:test'
import assert from 'node:assert/strict'
import { balancePractice, solution, undoEquation } from './balance.js'
import { countStarDraws, probabilityPractice } from './probability.js'
import { matchesRental, rentalCost, RENTAL_RULES } from './modelCheck.js'

test('two inverse moves preserve the solution and reject dividing before isolation', () => {
  for (const problem of balancePractice(() => 0).slice(2)) {
    assert.equal(undoEquation(problem, 'divide'), null)
    const isolated = undoEquation(problem,'subtract')
    const solved = undoEquation(isolated,'divide')
    assert.equal(solution(problem),solution(isolated))
    assert.deepEqual(solved,{ factor:1,added:0,total:solution(problem) })
    assert.equal(problem.factor * solved.total + problem.added, problem.total)
  }
})

test('repeated draws respect impossible, certain and mixed outcomes', () => {
  assert.equal(countStarDraws(0,5,10,()=>0),0)
  assert.equal(countStarDraws(5,5,10,()=>0.9999),10)
  const samples = [0,0.399,0.4,0.95]
  assert.equal(countStarDraws(2,5,samples.length,()=>samples.shift()),2)
  const deck = probabilityPractice(()=>0.9999)
  assert.deepEqual(deck.map(({stars})=>stars),[0,3,5,2])
})

test('only one rental rule matches the observations and the rule has a domain limit', () => {
  assert.deepEqual(RENTAL_RULES.map(matchesRental),[false,true,false])
  assert.equal(rentalCost(RENTAL_RULES[1],2),50)
  assert.equal(rentalCost(RENTAL_RULES[1],4),80)
  assert.equal(rentalCost(RENTAL_RULES[1],5),null)
  assert.equal(rentalCost(RENTAL_RULES[1],-1),null)
})
