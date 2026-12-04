/**
 * SkyTypewriter 3D — the game screen around the 3D scene.
 *
 *   IDLE (start card) → PLAYING → GAME_OVER | VICTORY (GameOverModal) → Play Again → PLAYING
 *
 * Who owns what:
 *   useSkyTypewriterGame   score, hearts, combo, accuracy, status, runId (rules: skyTypewriterState.js)
 *   useWordTyping          the one window 'keydown' listener; on only while `game.active`
 *   WordSpawner            moves / spawns words in R3F's frame loop; frozen while `!game.active`,
 *                          clears all words whenever runId changes
 *   useSkyTypewriterResult saves XP + the game record once per finished run (localStorage,
 *                          Play page XP counter, signed-in account)
 *
 * The 3D scene (SkyTypewriterScene.jsx: three.js, R3F, drei) is a separate chunk, so the start card
 * shows at once while the sky downloads behind it under a <GameViewport> spinner.
 *
 * The <Canvas> stays mounted across Play Again (no WebGL context churn); a new runId is
 * enough to reset the sky. Leaving the game unmounts it and R3F disposes the renderer and
 * stops its requestAnimationFrame loop. Every listener and timer here is removed in cleanup.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { playPath } from '../../arcade/zone.js'
import { formatDigits } from '../../utils/mathHeroText.js'
import { playSound } from '../../utils/sound.js'
import GameViewport from '../../components/game/GameViewport.jsx'
import { lazyWithPreload } from '../../shared/lib/lazyWithPreload.js'
import { SKY_TYPEWRITER_CONFIG, SKY_TYPEWRITER_MODES } from '../skyTypewriterConfig.js'
import useSkyTypewriterGame, { SKY_TYPEWRITER_STATUS } from '../useSkyTypewriterGame.js'
import useWordTyping from '../useWordTyping.js'
import GameOverModal from './GameOverModal.jsx'
import { SKY_TYPEWRITER_TEXT, SKY_TYPEWRITER_WORDS } from './text.js'
import useSkyTypewriterResult from './useSkyTypewriterResult.js'
import './sky-typewriter.css'
import { GameFullscreenButton } from '../../arcade/GameFullscreen.jsx'

// three.js, R3F and the sky scene load only when this game opens.
const SkyTypewriterScene = lazyWithPreload(() => import('./SkyTypewriterScene.jsx'))

/** How fast the sky scrolls at the starting pace; the pacer scales it with the player's pace (skyTypewriterConfig.js). */
const SCENERY_BASE_SPEED = SKY_TYPEWRITER_CONFIG.pacing.scenery.baseSpeed

/** World speed behind the summary: a slow drift instead of a frozen sky. */
const FINISHED_DRIFT_SPEED = 1.5

export default function SkyTypewriterGame({
  playerId,
  language = 'en',
  embedded = false,
  autoStart = false,
  onExit,
}) {
  const text = SKY_TYPEWRITER_TEXT[language] ?? SKY_TYPEWRITER_TEXT.en
  const n = (value) => formatDigits(value, language)
  const navigate = useNavigate()

  const game = useSkyTypewriterGame()
  const { record, totalXp, save, signedIn } = useSkyTypewriterResult(playerId, game)
  const {
    status, active, paused, finished, victory, runId,
    startGame, finishPractice, playAgain, resetGame, setPaused, togglePause,
    recordKeystroke, recordWord, loseLife, tickRun,
  } = game
  // the mode picked on the start card (Challenge is the default) and Free Practice's pace; a flight keeps the mode it started in
  const [pickedMode, setPickedMode] = useState(SKY_TYPEWRITER_MODES.CHALLENGE)
  const [practiceSpeed, setPracticeSpeed] = useState(SKY_TYPEWRITER_CONFIG.practice.defaultSpeed)
  const practice = game.practice
  const [sceneryFactor, setSceneryFactor] = useState(1) // reported by the pacer: the sky speeds up and eases off with the player

  const wordsRef = useRef([]) // live words, written by WordSpawner, read by useWordTyping
  const effectsRef = useRef([]) // hit-beam events, written by useWordTyping, drained by WordHitEffects
  const stageRef = useRef(null)

  /* ---------- starting, restarting, leaving ---------- */
  const begin = useCallback((action) => {
    effectsRef.current.length = 0 // drop beams queued from the last flight
    action()
    stageRef.current?.focus({ preventScroll: true }) // so Space/Enter can't re-press a button
  }, [])

  const handleStart = useCallback(() => {
    playSound('click')
    begin(() => startGame(pickedMode))
  }, [begin, startGame, pickedMode])

  const handlePlayAgain = useCallback(() => {
    playSound('click')
    begin(() => playAgain(game.mode)) // the same mode again
  }, [begin, playAgain, game.mode])

  const handleExit = useCallback(() => {
    playSound('click')
    resetGame()
    if (onExit) onExit() // launcher dialog closes itself
    else navigate(playPath('logic')) // its audience pill: Logic & Typing
  }, [navigate, onExit, resetGame])

  // The launcher already had its own Start button.
  useEffect(() => {
    if (autoStart) startGame()
  }, [autoStart, startGame])

  /* ---------- typing ---------- */
  const onWordComplete = useCallback(() => {
    playSound('correct')
    recordWord()
  }, [recordWord])

  useWordTyping({
    wordsRef,
    effectsRef,
    enabled: active, // listener is removed while paused / finished / on the start card
    onKeystroke: recordKeystroke,
    onWordComplete,
  })

  // A word reached the danger zone. In the warm-up, or inside the short recovery window after a lost feather,
  // it is free (a quiet click); otherwise it costs a feather.
  const warmUp = game.warmUp
  const onMiss = useCallback((word, { shielded = false } = {}) => {
    playSound(warmUp || practice || shielded ? 'click' : 'wrong')
    loseLife({ shielded })
  }, [loseLife, warmUp, practice])

  /* ---------- end-of-flight sound ---------- */
  useEffect(() => {
    if (status === SKY_TYPEWRITER_STATUS.VICTORY) playSound('complete')
  }, [status])

  /* ---------- pause: Esc, and automatically when the tab is hidden ---------- */
  useEffect(() => {
    if (status !== SKY_TYPEWRITER_STATUS.PLAYING) return undefined

    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      togglePause()
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') setPaused(true)
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [status, togglePause, setPaused])

  const worldSpeed = active ? SCENERY_BASE_SPEED * sceneryFactor : finished ? FINISHED_DRIFT_SPEED : 0

  return (
    <div className={`stw${embedded ? ' is-embedded' : ''}`}>
      {embedded ? (
        <h1 className="stw-sr-only">{text.title}</h1>
      ) : (
        <header className="stw-head game-fs-header is-centered">
          <h1 className="stw-title">{text.title}</h1>
          {/* full screen on the game page (the launcher dialog has its own button) */}
          <GameFullscreenButton />
        </header>
      )}

      <div ref={stageRef} className="stw-stage" tabIndex={-1} aria-label={text.stage}>
        <GameViewport label={text.loading}>
          <SkyTypewriterScene
            className="stw-canvas"
            effectsRef={effectsRef}
            score={game.score}
            lives={game.lives}
            combo={game.combo}
            paused={paused}
            status={status}
            onTogglePause={togglePause}
            warmUpLeft={game.warmUpLeft}
            notice={game.notice}
            worldSpeed={worldSpeed}
            words={SKY_TYPEWRITER_WORDS}
            runId={runId}
            active={active}
            wordsRef={wordsRef}
            warmUp={warmUp}
            safe={warmUp || practice}
            mode={game.mode}
            practiceSpeed={practiceSpeed}
            onEndPractice={finishPractice}
            onPracticeSpeed={setPracticeSpeed}
            hudLabels={{
              challenge: text.badgeChallenge,
              practice: text.badgePractice,
              speed: text.speedLabel,
              relaxed: text.speedRelaxed,
              normal: text.speedNormal,
              end: text.endPractice,
              cleared: text.practiceCleared,
            }}
            accuracy={game.accuracy}
            onMiss={onMiss}
            onClock={tickRun}
            onPace={setSceneryFactor}
            loadingLabel={text.loading}
          />
        </GameViewport>

        {status === SKY_TYPEWRITER_STATUS.IDLE && (
          <div className="stw-finish-backdrop">
            <section className="stw-finish is-start" aria-labelledby="stw-start-title">
              <div className="stw-finish__icon" aria-hidden="true">⌨️</div>
              <h2 id="stw-start-title" className="stw-finish__title">{text.title}</h2>
              <p className="stw-finish__copy">{text.intro}</p>
              <p className="stw-finish__copy is-small">{text.howTo}{pickedMode === SKY_TYPEWRITER_MODES.CHALLENGE && ` ${text.goal(n(game.targetScore))}`}</p>
              {/* Challenge (default) or Free Practice */}
              <div className="stw-modes" role="radiogroup" aria-label={text.modeLabel}>
                {[
                  [SKY_TYPEWRITER_MODES.CHALLENGE, text.modeChallenge, text.modeChallengeCopy, '🏆'],
                  [SKY_TYPEWRITER_MODES.PRACTICE, text.modePractice, text.modePracticeCopy, '🌤️'],
                ].map(([value, label, copy, icon]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={pickedMode === value}
                    className={`stw-mode${pickedMode === value ? ' is-picked' : ''}`}
                    onClick={() => { playSound('click'); setPickedMode(value) }}
                  >
                    <span className="stw-mode__icon" aria-hidden="true">{icon}</span>
                    <span className="stw-mode__label">{label}</span>
                    <span className="stw-mode__copy">{copy}</span>
                  </button>
                ))}
              </div>
              {pickedMode === SKY_TYPEWRITER_MODES.CHALLENGE && record.bestScore > 0 && <p className="stw-badge is-inline">{text.best(n(record.bestScore))}</p>}
              <div className="stw-finish__actions">
                <button type="button" className="stw-btn is-primary" onClick={handleStart} autoFocus>
                  {text.start}
                </button>
              </div>
            </section>
          </div>
        )}

        {paused && (
          <button type="button" className="stw-paused" onClick={togglePause}>
            <span className="stw-paused__label">{text.paused}</span>
            <span className="stw-btn is-primary">▶ {text.resume}</span>
          </button>
        )}

        {finished && (
          <GameOverModal
            key={runId}
            victory={victory}
            practice={practice}
            score={game.score}
            lives={game.lives}
            combo={game.combo}
            paused={paused}
            status={status}
            onTogglePause={togglePause}
            wordsTyped={game.wordsTyped}
            accuracy={game.accuracy}
            bestCombo={game.bestCombo}
            xpReward={game.xpReward}
            totalXp={totalXp}
            save={save}
            signedIn={signedIn}
            language={language}
            text={text}
            onPlayAgain={handlePlayAgain}
            onExit={handleExit}
          />
        )}
      </div>
    </div>
  )
}
