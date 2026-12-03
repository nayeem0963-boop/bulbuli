import assert from 'node:assert/strict'
import test from 'node:test'
import { completesWord, extraSymbols, nextStreakGoal, splitWords, streakMilestone } from './feedback.js'
import { KEY_SOUND_RECIPES, keySoundKinds, playRecipe } from './keySounds.js'

test('streak milestones fire once at 5, 10, 20 and then every 20', () => {
  assert.deepEqual([4, 5, 6, 10, 11, 20, 21, 40, 60].map((streak) => streakMilestone(streak - 1, streak)), [0, 5, 0, 10, 0, 20, 0, 40, 60])
  assert.equal(streakMilestone(5, 0), 0) // a typo resets the streak: nothing to celebrate
  assert.equal(streakMilestone(5, 5), 0)
})

test('the next streak goal is always above the current streak', () => {
  assert.deepEqual([0, 4, 5, 9, 10, 19, 20, 35].map(nextStreakGoal), [5, 5, 10, 10, 20, 20, 40, 40])
})

test('completesWord is true on the last letter of a word only', () => {
  const prompt = 'cat sun'
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((position) => completesWord(prompt, position)), [false, false, true, false, false, false, true])
  assert.equal(completesWord('', 0), false)
  assert.equal(completesWord('a', 0), true)
})

test('splitWords keeps each word with its start index', () => {
  assert.deepEqual(splitWords('the  big cat.'), [{ text: 'the', start: 0 }, { text: 'big', start: 5 }, { text: 'cat.', start: 9 }])
  assert.deepEqual(splitWords(''), [])
})

test('extraSymbols lists punctuation and digits once, never letters, space or semicolon', () => {
  assert.deepEqual(extraSymbols("It's fun, isn't it? Yes; 2 ok."), ["'", ',', '?', '2', '.'])
  assert.deepEqual(extraSymbols('asdf jkl;'), [])
})

test('every key sound is a quiet, short recipe that schedules its notes', () => {
  assert.deepEqual(keySoundKinds().sort(), ['done', 'key', 'milestone', 'typo', 'word'])
  for (const notes of Object.values(KEY_SOUND_RECIPES)) {
    for (const [offset, frequency, length, peak] of notes) {
      assert.ok(offset >= 0 && offset < 0.5 && frequency >= 120 && frequency <= 1500 && length > 0 && length <= 0.4 && peak > 0 && peak <= 0.07)
    }
  }
  const scheduled = []
  const node = () => ({ connect() {}, disconnect() {}, start: (when) => scheduled.push(when), stop() {}, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } })
  const audio = { currentTime: 1, destination: {}, createOscillator: node, createGain: node }
  assert.equal(playRecipe(audio, 'word'), 2)
  assert.deepEqual(scheduled, [1, 1.07])
  assert.equal(playRecipe(audio, 'nope'), 0)
})
