import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fingerFor, finishRound, MODES, roundStats, startRound, typeCharacter } from './engine.js'

test('wrong keys do not advance and correct keys build a streak', () => {
  let round = startRound('home', 1000)
  round = typeCharacter(round, 'x', 1100)
  assert.equal(round.position, 0)
  assert.equal(round.mistakes, 1)
  round = typeCharacter(round, 'A', 1200)
  round = typeCharacter(round, ' ', 1300)
  assert.equal(round.position, 2)
  assert.equal(round.streak, 2)
  assert.equal(roundStats(round, 1300).accuracy, 67)
})

test('completion computes rewards once and counts only complete words', () => {
  let round = startRound('words', 0)
  for (const character of MODES.words.prompt) round = typeCharacter(round, character, 60000)
  const stats = roundStats(round, 60000)
  assert.equal(round.finishedAt, 60000)
  assert.equal(stats.words, 7)
  assert.equal(stats.wpm, Math.round(MODES.words.prompt.length / 5))
  assert.equal(stats.stars, 3)
  assert.equal(stats.xp, MODES.words.prompt.length + 15)
  assert.equal(typeCharacter(round, 'x', 70000), round)
  const partial = { ...startRound('words', 0), position: 2 }
  assert.equal(roundStats(partial, 1000).words, 0)
})

test('timed rounds stop at the deadline and empty rounds earn nothing', () => {
  const round = startRound('speed', 1000)
  const expired = typeCharacter(round, 't', 61000)
  assert.equal(expired.position, 0)
  assert.equal(expired.finishedAt, 61000)
  assert.equal(roundStats(expired, 62000).xp, 0)
  assert.equal(finishRound(expired, 70000), expired)
})

test('home row and space have the correct finger guide', () => {
  assert.equal(fingerFor('a'), 'leftPinky')
  assert.equal(fingerFor('f'), 'leftIndex')
  assert.equal(fingerFor('j'), 'rightIndex')
  assert.equal(fingerFor(';'), 'rightPinky')
  assert.equal(fingerFor(' '), 'thumbs')
})
