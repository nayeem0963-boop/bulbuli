/**
 * SkyTypewriter3D rules with no React in them, so they can be tested (skyTypewriterState.test.js).
 * useSkyTypewriterGame.js wraps each of these in a setState updater.
 *
 *   IDLE ──start──▶ PLAYING ──lives hit 0──▶ GAME_OVER
 *                      │
 *                      └──score ≥ targetScore──▶ VICTORY
 *
 * Free Practice (mode 'practice') shares the same states but never reaches GAME_OVER or VICTORY: a miss only clears the
 * word and resets the combo, and the player ends the session (SESSION_END) when they like.
 *
 * Failure is forgiving: the first minutes are a WARM-UP (no feather is lost until its time AND word count have both
 * passed; a missed word is just recycled), then each miss costs one feather (the hearts). A streak of 10 gives one back.
 * The numbers are in skyTypewriterConfig.js.
 *
 * Every transition into PLAYING bumps runId. WordSpawner, the XP saver and the canvas
 * key off runId, so "Play Again" is one state change that resets everything at once.
 */

import { SKY_TYPEWRITER_CONFIG, SKY_TYPEWRITER_MODES } from './skyTypewriterConfig.js'

export const SKY_TYPEWRITER_STATUS = Object.freeze({
  IDLE: 'IDLE',
  PLAYING: 'PLAYING',
  GAME_OVER: 'GAME_OVER',
  VICTORY: 'VICTORY',
  /** Free Practice only: the player ended the session (there is no Game Over in practice). */
  SESSION_END: 'SESSION_END',
})

export const MODE = SKY_TYPEWRITER_MODES

const { warmUp: WARM_UP, feathers: FEATHERS } = SKY_TYPEWRITER_CONFIG

export const INITIAL_LIVES = FEATHERS.max
/** Score that ends a flight in VICTORY. 500 = difficulty level 5, the top of skyTypewriterDifficulty.js. */
export const DEFAULT_TARGET_SCORE = 500
/** Points for one finished word before the combo multiplier. */
export const BASE_WORD_POINTS = 10
/** The combo multiplier stops growing here (×2.0 at a 6-word streak). */
const MAX_COMBO_STEPS = 5

export const isFinished = (status) => (
  status === SKY_TYPEWRITER_STATUS.GAME_OVER
  || status === SKY_TYPEWRITER_STATUS.VICTORY
  || status === SKY_TYPEWRITER_STATUS.SESSION_END
)

export const isPractice = (state) => state.mode === MODE.PRACTICE

export function createInitialState(runId = 0, mode = MODE.CHALLENGE) {
  return {
    /** 'challenge' (feathers, warm-up, target score) or 'practice' (no Game Over, no target score) */
    mode: mode === MODE.PRACTICE ? MODE.PRACTICE : MODE.CHALLENGE,
    status: SKY_TYPEWRITER_STATUS.IDLE,
    paused: false,
    score: 0,
    lives: INITIAL_LIVES,
    combo: 0,
    bestCombo: 0,
    wordsTyped: 0,
    wordsMissed: 0,
    accuracy: 100,
    correctKeystrokes: 0,
    totalKeystrokes: 0,
    runId,
    // warm-up: a safe practice window (see settleWarmUp)
    warmUp: mode !== MODE.PRACTICE, // practice has no feathers to protect, so no warm-up
    runSeconds: 0,
    wordsRecycled: 0, // words that reached the danger zone during the warm-up and were safely cleared
    // a short message for the HUD toast: { id, kind } where kind is 'warmup-safe' | 'warmup-over' | 'feather-lost' | 'feather-restored'
    notice: null,
  }
}

const withNotice = (state, kind) => ({ ...state, notice: { id: (state.notice?.id ?? 0) + 1, kind } })

/** Seconds and words still to go before the warm-up ends (both must reach 0). */
export const warmUpLeft = (state) => ({
  seconds: Math.max(0, Math.ceil(WARM_UP.seconds - state.runSeconds)),
  words: Math.max(0, WARM_UP.words - state.wordsTyped - state.wordsRecycled),
})

/** Ends the warm-up (once, for good) when both the time and the word count have passed. */
function settleWarmUp(state) {
  if (!state.warmUp) return state
  const left = warmUpLeft(state)
  return left.seconds === 0 && left.words === 0 ? withNotice({ ...state, warmUp: false }, 'warmup-over') : state
}

/** The spawner reports the run's active seconds; the HUD countdown and the end of the warm-up follow it. */
export function applyTick(state, runSeconds) {
  if (!isLive(state)) return state
  const whole = Math.floor(runSeconds)
  if (!Number.isFinite(whole) || whole <= state.runSeconds) return state
  return settleWarmUp({ ...state, runSeconds: whole })
}

/** A fresh flight, already PLAYING: full hearts, no score, new runId. Used by Start and Play Again. */
export const startRun = (state, mode = MODE.CHALLENGE) => ({
  ...createInitialState(state.runId + 1, mode),
  status: SKY_TYPEWRITER_STATUS.PLAYING,
})

/** Back to the start screen (Exit to Menu inside the game). Also bumps runId so the sky is cleared. */
export const resetRun = (state) => createInitialState(state.runId + 1, state.mode)

const isLive = (state) => state.status === SKY_TYPEWRITER_STATUS.PLAYING && !state.paused

/** ×1.0 for the first word, +0.2 per word in a streak, capped at ×2.0. */
export function comboMultiplier(combo) {
  const steps = Math.min(MAX_COMBO_STEPS, Math.max(0, Math.floor(combo) - 1))
  return 1 + steps * 0.2
}

export function applyKeystroke(state, isCorrect) {
  if (!isLive(state)) return state
  const totalKeystrokes = state.totalKeystrokes + 1
  const correctKeystrokes = state.correctKeystrokes + (isCorrect ? 1 : 0)
  return {
    ...state,
    totalKeystrokes,
    correctKeystrokes,
    accuracy: Math.round((correctKeystrokes / totalKeystrokes) * 100),
  }
}

export function applyWord(state, { basePoints = BASE_WORD_POINTS, targetScore = DEFAULT_TARGET_SCORE } = {}) {
  if (!isLive(state)) return state
  const combo = state.combo + 1
  const safeBase = Number.isFinite(basePoints) ? Math.max(0, basePoints) : 0
  const score = state.score + Math.round(safeBase * comboMultiplier(combo))
  // every 10th word of a streak (x10, x20 ...) gives back one lost feather
  const restores = combo % FEATHERS.restoreEveryCombo === 0 && state.lives < FEATHERS.max
  const next = {
    ...state,
    score,
    combo,
    bestCombo: Math.max(state.bestCombo, combo),
    wordsTyped: state.wordsTyped + 1,
    lives: restores ? state.lives + 1 : state.lives,
    // practice has no target score: it goes on until the player ends the session
    status: !isPractice(state) && score >= targetScore ? SKY_TYPEWRITER_STATUS.VICTORY : state.status,
  }
  return settleWarmUp(restores ? withNotice(next, 'feather-restored') : next)
}

/**
 * A word flew past the bird. Always breaks the combo. What it costs:
 *   - during the warm-up: nothing (the word is recycled, notice 'warmup-safe');
 *   - `shielded` (the recovery window after a lost feather is open): nothing;
 *   - otherwise: one feather, and the flight ends when the last one goes.
 */
export function applyMiss(state, { shielded = false } = {}) {
  if (!isLive(state)) return state
  const missed = { ...state, combo: 0, wordsMissed: state.wordsMissed + 1 }
  // Free Practice: the word is just cleared, the streak resets, and the flight goes on
  if (isPractice(state)) return withNotice({ ...missed, wordsRecycled: state.wordsRecycled + 1 }, 'practice-cleared')
  if (state.warmUp) return settleWarmUp(withNotice({ ...missed, wordsRecycled: state.wordsRecycled + 1 }, 'warmup-safe'))
  if (shielded) return missed
  const lives = Math.max(0, state.lives - 1)
  return withNotice({
    ...missed,
    lives,
    status: lives === 0 ? SKY_TYPEWRITER_STATUS.GAME_OVER : state.status,
  }, 'feather-lost')
}

export const applyPause = (state, paused) => (
  state.status === SKY_TYPEWRITER_STATUS.PLAYING && state.paused !== paused ? { ...state, paused } : state
)

/** Free Practice: the player ends the session to see their summary. Challenge cannot be ended this way. */
export const endPractice = (state) => (
  isPractice(state) && state.status === SKY_TYPEWRITER_STATUS.PLAYING
    ? { ...state, status: SKY_TYPEWRITER_STATUS.SESSION_END, paused: false }
    : state
)

export const finishRun = (state, status) => (
  state.status === SKY_TYPEWRITER_STATUS.PLAYING ? { ...state, status, paused: false } : state
)
