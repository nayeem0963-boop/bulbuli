import { useCallback, useState } from 'react'
import { getSkyTypewriterDifficulty } from './skyTypewriterDifficulty.js'
import { SKY_TYPEWRITER_MODES } from './skyTypewriterConfig.js'
import { calculateSkyTypewriterXp } from './skyTypewriterRewards.js'
import {
  DEFAULT_TARGET_SCORE,
  warmUpLeft,
  SKY_TYPEWRITER_STATUS,
  applyKeystroke,
  applyMiss,
  applyPause,
  applyTick,
  applyWord,
  endPractice,
  createInitialState,
  finishRun,
  isFinished,
  resetRun,
  startRun,
} from './skyTypewriterState.js'

export { SKY_TYPEWRITER_STATUS } from './skyTypewriterState.js'

/**
 * All of a SkyTypewriter flight's state. The rules live in skyTypewriterState.js.
 *
 *   const game = useSkyTypewriterGame({ targetScore: 500 })
 *   game.playAgain()   // fresh PLAYING run: 3 hearts, warm-up on, score 0, new runId → spawner clears its words
 */
export default function useSkyTypewriterGame({ targetScore = DEFAULT_TARGET_SCORE } = {}) {
  const [state, setState] = useState(() => createInitialState())
  const difficulty = getSkyTypewriterDifficulty(state.score)

  /** `mode`: 'challenge' (default) or 'practice'. */
  const startGame = useCallback((mode = SKY_TYPEWRITER_MODES.CHALLENGE) => setState((current) => startRun(current, mode)), [])
  const playAgain = startGame
  const finishPractice = useCallback(() => setState(endPractice), [])
  const resetGame = useCallback(() => setState(resetRun), [])

  const recordKeystroke = useCallback((isCorrect) => {
    setState((current) => applyKeystroke(current, isCorrect))
  }, [])

  const recordWord = useCallback((basePoints) => {
    setState((current) => applyWord(current, { basePoints, targetScore }))
  }, [targetScore])

  /** `shielded`: the recovery window after a lost feather is open, so this miss is free. */
  const loseLife = useCallback((options) => setState((current) => applyMiss(current, options)), [])
  const tickRun = useCallback((seconds) => setState((current) => applyTick(current, seconds)), [])

  const setPaused = useCallback((paused) => setState((current) => applyPause(current, paused)), [])
  const togglePause = useCallback(() => setState((current) => applyPause(current, !current.paused)), [])

  const endGame = useCallback(() => setState((current) => finishRun(current, SKY_TYPEWRITER_STATUS.GAME_OVER)), [])
  const winGame = useCallback(() => setState((current) => finishRun(current, SKY_TYPEWRITER_STATUS.VICTORY)), [])

  const playing = state.status === SKY_TYPEWRITER_STATUS.PLAYING
  const victory = state.status === SKY_TYPEWRITER_STATUS.VICTORY

  return {
    ...state,
    targetScore,
    difficulty,
    flightSpeed: difficulty.flightSpeed,
    /** True while words should move and keys should count. */
    active: playing && !state.paused,
    finished: isFinished(state.status),
    victory,
    warmUpLeft: warmUpLeft(state),
    xpReward: calculateSkyTypewriterXp({ ...state, won: victory, practice: state.mode === SKY_TYPEWRITER_MODES.PRACTICE }),
    practice: state.mode === SKY_TYPEWRITER_MODES.PRACTICE,
    startGame,
    finishPractice,
    playAgain,
    resetGame,
    recordKeystroke,
    recordWord,
    loseLife,
    tickRun,
    setPaused,
    togglePause,
    endGame,
    winGame,
  }
}
