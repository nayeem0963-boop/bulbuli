import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildPrompt, fingerFor, finishRound, isLessonComplete, isLevelUnlocked, isNewBest, levelCount, roundStats, startRound, typeCharacter } from './engine.js'

test('wrong keys do not advance and correct keys build a streak', () => {
  let round = { ...startRound('home', 1000), prompt: 'a s d f' }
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
  const prompt = round.prompt
  for (const character of prompt) round = typeCharacter(round, character, 60000)
  const stats = roundStats(round, 60000)
  assert.equal(round.finishedAt, 60000)
  assert.equal(stats.words, 5)
  assert.equal(stats.wpm, Math.round(prompt.length / 5))
  assert.equal(stats.stars, 3)
  assert.equal(stats.xp, prompt.length + 15)
  assert.equal(typeCharacter(round, 'x', 70000), round)
  const partial = { ...startRound('words', 0), position: 2 }
  assert.equal(roundStats(partial, 1000).words, 0)
})

test('prompts are randomized and each home row level only uses its own keys', () => {
  const seen = new Set(Array.from({ length: 12 }, () => buildPrompt('home', 0)))
  assert.ok(seen.size > 1)
  assert.equal(levelCount('home'), 5)
  const allowed = ['asdf ', 'jkl; ', 'asdfjkl; ', 'asdfjkl; ']
  allowed.forEach((keys, level) => {
    for (let i = 0; i < 20; i += 1) assert.ok([...buildPrompt('home', level)].every((c) => keys.includes(c)))
  })
  for (const word of buildPrompt('home', 4).split(' ')) assert.ok([...word].every((c) => 'asdfghjkl'.includes(c)))
  assert.ok(buildPrompt('words', 3).split(' ').every((word) => word.length >= 5))
})

test('the 60-second challenge refills prompts and runs the full minute', () => {
  let round = startRound('speed', 0)
  const first = round.prompt
  for (const character of first) round = typeCharacter(round, character, 10000)
  assert.equal(round.finishedAt, null)
  assert.notEqual(round.prompt, first)
  assert.equal(round.position, 0)
  assert.equal(roundStats(round, 30000).words, first.split(' ').length)
  for (const character of round.prompt) round = typeCharacter(round, character, 30000)
  assert.equal(round.finishedAt, null)
  const end = typeCharacter(round, 'x', 61000)
  assert.equal(end.finishedAt, 60000)
  const stats = roundStats(end, 61000)
  assert.equal(stats.accuracy, 100)
  assert.ok(stats.wpm > 0)
})

test('lessons unlock after two stars and only speed records a personal best', () => {
  assert.equal(isLevelUnlocked({}, 'home', 0), true)
  assert.equal(isLevelUnlocked({ 'home-0': 1 }, 'home', 1), false)
  assert.equal(isLevelUnlocked({ 'home-0': 2 }, 'home', 1), true)
  assert.equal(isNewBest(20, { wpm: 25 }, 'speed'), true)
  assert.equal(isNewBest(25, { wpm: 25 }, 'speed'), false)
  assert.equal(isNewBest(undefined, { wpm: 0 }, 'speed'), false)
  assert.equal(isNewBest(0, { wpm: 30 }, 'home'), false)
  let round = startRound('home', 0, 1)
  for (const character of round.prompt) round = typeCharacter(round, character, 5000)
  assert.equal(isLessonComplete(round), true)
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
