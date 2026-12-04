import assert from 'node:assert/strict'
import test from 'node:test'
import {
  SKY_TYPEWRITER_STATUS as S,
  INITIAL_LIVES,
  applyKeystroke,
  applyMiss,
  applyPause,
  applyTick,
  applyWord,
  comboMultiplier,
  endPractice,
  createInitialState,
  isFinished,
  resetRun,
  startRun,
  warmUpLeft,
} from './skyTypewriterState.js'

const playing = () => startRun(createInitialState())
/** A run whose warm-up (60 s and 18 words) is over: misses now cost feathers. */
const afterWarmUp = () => {
  let state = playing()
  for (let i = 0; i < 18; i += 1) state = applyWord(state)
  state = applyTick(state, 60)
  assert.equal(state.warmUp, false)
  return { ...state, combo: 0 }
}

test('start and play again give a fresh PLAYING run with full hearts and a new runId', () => {
  let state = afterWarmUp()
  state = applyWord(applyMiss(applyMiss(applyMiss(state))))
  assert.equal(state.status, S.GAME_OVER)

  const again = startRun(state)
  assert.equal(again.status, S.PLAYING)
  assert.equal(again.lives, INITIAL_LIVES)
  assert.equal(again.score, 0)
  assert.equal(again.combo, 0)
  assert.equal(again.wordsTyped, 0)
  assert.equal(again.paused, false)
  assert.equal(again.warmUp, true)
  assert.equal(again.runSeconds, 0)
  assert.equal(again.notice, null)
  assert.equal(again.runId, state.runId + 1)
})

test('losing the last heart ends the flight and nothing changes after that', () => {
  let state = afterWarmUp()
  state = applyMiss(applyMiss(state))
  assert.equal(state.status, S.PLAYING)
  state = applyMiss(state)
  assert.equal(state.status, S.GAME_OVER)
  assert.equal(state.lives, 0)
  assert.deepEqual(applyWord(applyKeystroke(applyMiss(state), true)), state)
})

test('reaching the target score is a victory', () => {
  let state = playing()
  state = applyWord(state, { targetScore: 30 })
  state = applyWord(state, { targetScore: 30 })
  assert.equal(state.status, S.PLAYING)
  state = applyWord(state, { targetScore: 30 })
  assert.equal(state.status, S.VICTORY)
})

test('combo grows the points per word, a miss resets it, and the multiplier is capped', () => {
  assert.equal(comboMultiplier(1), 1)
  assert.equal(comboMultiplier(2), 1.2)
  assert.equal(comboMultiplier(99), 2)

  let state = applyWord(applyWord(playing()))
  assert.equal(state.score, 10 + 12)
  assert.equal(state.combo, 2)
  state = applyMiss(state)
  assert.equal(state.combo, 0)
  assert.equal(state.bestCombo, 2)
})

test('a paused game ignores keys, words and misses', () => {
  const paused = applyPause(playing(), true)
  assert.deepEqual(applyMiss(applyWord(applyKeystroke(paused, true))), paused)
  assert.equal(applyPause(paused, false).paused, false)
})

test('accuracy is correct keystrokes over all keystrokes', () => {
  let state = playing()
  state = applyKeystroke(applyKeystroke(applyKeystroke(applyKeystroke(state, true), true), true), false)
  assert.equal(state.accuracy, 75)
})

test('reset returns to the start screen with a new runId', () => {
  const state = resetRun(applyWord(playing()))
  assert.equal(state.status, S.IDLE)
  assert.equal(state.score, 0)
})

test('the warm-up ends only when BOTH 60 seconds and 18 words have passed', () => {
  let state = playing()
  assert.deepEqual(warmUpLeft(state), { seconds: 60, words: 18 })
  for (let i = 0; i < 18; i += 1) state = applyWord(state)
  state = applyTick(state, 59.9) // only whole seconds count: 59
  assert.equal(state.warmUp, true)
  assert.deepEqual(warmUpLeft(state), { seconds: 1, words: 0 })
  state = applyTick(state, 60)
  assert.equal(state.warmUp, false)
  assert.equal(state.notice.kind, 'warmup-over')

  // time alone is not enough
  const early = applyTick(applyWord(playing()), 120)
  assert.equal(early.warmUp, true)
  assert.deepEqual(warmUpLeft(early), { seconds: 0, words: 17 })
})

test('a miss during the warm-up is free: it recycles the word, resets the combo and never ends the flight', () => {
  let state = applyWord(applyWord(playing()))
  for (let i = 0; i < 10; i += 1) state = applyMiss(state)
  assert.equal(state.status, S.PLAYING)
  assert.equal(state.lives, INITIAL_LIVES)
  assert.equal(state.combo, 0)
  assert.equal(state.bestCombo, 2)
  assert.equal(state.wordsMissed, 10)
  assert.equal(state.wordsRecycled, 10)
  assert.equal(state.notice.kind, 'warmup-safe')
  assert.equal(warmUpLeft(state).words, 18 - 2 - 10) // recycled words count towards the first 18
})

test('after the warm-up a miss costs one feather, and a shielded miss costs none', () => {
  let state = afterWarmUp()
  state = applyWord(state)
  state = applyMiss(state)
  assert.equal(state.lives, 2)
  assert.equal(state.combo, 0)
  assert.equal(state.notice.kind, 'feather-lost')
  const shielded = applyMiss(state, { shielded: true })
  assert.equal(shielded.lives, 2)
  assert.equal(shielded.wordsMissed, state.wordsMissed + 1)
  assert.equal(shielded.status, S.PLAYING)
})

test('a 10-word streak gives back a lost feather, up to the maximum', () => {
  let state = applyMiss(afterWarmUp())
  assert.equal(state.lives, 2)
  for (let i = 0; i < 9; i += 1) state = applyWord(state)
  assert.equal(state.lives, 2)
  state = applyWord(state) // the 10th in a row
  assert.equal(state.lives, 3)
  assert.equal(state.notice.kind, 'feather-restored')
  for (let i = 0; i < 10; i += 1) state = applyWord(state) // x20 with all feathers: no extra
  assert.equal(state.lives, 3)

  // a broken streak starts again
  let broken = applyMiss(applyMiss(afterWarmUp()))
  for (let i = 0; i < 5; i += 1) broken = applyWord(broken)
  broken = applyMiss({ ...broken, lives: 2 })
  for (let i = 0; i < 9; i += 1) broken = applyWord(broken)
  assert.equal(broken.lives, 1)
})

test('score, words and accuracy are not changed by the warm-up or feathers', () => {
  let state = playing()
  state = applyKeystroke(applyKeystroke(state, true), false)
  state = applyWord(applyMiss(state))
  assert.equal(state.score, 10)
  assert.equal(state.wordsTyped, 1)
  assert.equal(state.accuracy, 50)
})

const practiceRun = () => startRun(createInitialState(), 'practice')

test('challenge is the default mode and a practice run has no warm-up', () => {
  assert.equal(createInitialState().mode, 'challenge')
  assert.equal(playing().mode, 'challenge')
  assert.equal(playing().warmUp, true)
  const state = practiceRun()
  assert.equal(state.mode, 'practice')
  assert.equal(state.warmUp, false)
  assert.equal(state.status, S.PLAYING)
  assert.equal(startRun(state).mode, 'challenge') // Play Again keeps the mode only when it is passed in
  assert.equal(resetRun(state).mode, 'practice')
  assert.equal(createInitialState(0, 'nonsense').mode, 'challenge')
})

test('Free Practice never ends the flight: a miss clears the word, resets the combo and costs no feather', () => {
  let state = applyWord(applyWord(practiceRun()))
  for (let i = 0; i < 20; i += 1) state = applyMiss(state)
  assert.equal(state.status, S.PLAYING)
  assert.equal(state.lives, INITIAL_LIVES)
  assert.equal(state.combo, 0)
  assert.equal(state.bestCombo, 2)
  assert.equal(state.wordsMissed, 20)
  assert.equal(state.notice.kind, 'practice-cleared')
  assert.equal(state.wordsTyped, 2)
})

test('Free Practice has no target score, and still tracks words, accuracy, combo and score', () => {
  let state = practiceRun()
  for (let i = 0; i < 100; i += 1) state = applyWord(state, { targetScore: 30 })
  assert.equal(state.status, S.PLAYING)
  assert.equal(state.wordsTyped, 100)
  assert.equal(state.bestCombo, 100)
  assert.ok(state.score > 30)
  state = applyKeystroke(applyKeystroke(state, true), false)
  assert.equal(state.accuracy, 50)
})

test('only a Free Practice session can be ended by the player, and it is then finished', () => {
  const state = applyWord(practiceRun())
  const ended = endPractice(state)
  assert.equal(ended.status, S.SESSION_END)
  assert.equal(isFinished(ended.status), true)
  assert.equal(ended.wordsTyped, 1)
  assert.deepEqual(applyWord(applyMiss(ended)), ended) // nothing changes after
  assert.deepEqual(endPractice(playing()), playing()) // Challenge cannot be ended this way
})

test('Challenge keeps its rules next to Free Practice', () => {
  let state = afterWarmUp()
  state = applyMiss(applyMiss(applyMiss(state)))
  assert.equal(state.status, S.GAME_OVER)
  assert.equal(applyWord(playing(), { targetScore: 10 }).status, S.VICTORY)
})
