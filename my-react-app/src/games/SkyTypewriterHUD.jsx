import { memo } from 'react'
import './sky-typewriter-hud.css'

/** The toast under the stats after something happens: text per notice kind (state.notice.kind). */
const NOTICE_TEXT = {
  'warmup-safe': 'Warm-Up Safe!',
  'warmup-over': 'Warm-up over. Fly carefully!',
  'feather-lost': 'Feather lost! Brief shield',
  'feather-restored': 'Feather restored!',
  'practice-cleared': 'Word cleared. Keep going!',
}

/**
 * In-flight stats drawn over the stage (score, hearts, combo, warm-up badge, toasts, pause).
 * The end-of-flight dialog is GameOverModal.jsx, rendered outside the <Canvas>
 * so it gets normal focus, clicks and keyboard handling.
 */
function SkyTypewriterHUD({
  score = 0,
  lives = 3,
  combo = 0,
  paused = false,
  status = 'PLAYING',
  warmUp = false,
  mode = 'challenge',
  practiceSpeed = 'relaxed',
  onEndPractice,
  onPracticeSpeed,
  labels = {},
  warmUpLeft = { seconds: 0, words: 0 },
  notice = null,
  onTogglePause,
}) {
  const safeLives = Math.max(0, Math.min(3, lives))
  const practice = mode === 'practice'
  const L = {
    challenge: 'Challenge', practice: 'Practice', speed: 'Speed', relaxed: 'Relaxed', normal: 'Normal', end: 'End Practice', cleared: 'Word cleared. Keep going!', ...labels,
  }

  return (
    <div className="sky-typewriter-hud-root">
      <div className="sky-typewriter-hud">
        <div className="sky-typewriter-hud__stats" aria-label="Game status">
          <div className="sky-typewriter-hud__pill">
            <span className="sky-typewriter-hud__label">Score</span>
            <span className="sky-typewriter-hud__value" aria-live="polite">{score}</span>
          </div>

          {!practice && (
          <div
            className="sky-typewriter-hud__pill sky-typewriter-hud__lives"
            role="img"
            aria-label={`${safeLives} of 3 lives remaining`}
          >
            {[0, 1, 2].map((heart) => (
              <span key={heart} className={heart < safeLives ? 'is-alive' : 'is-lost'} aria-hidden="true">
                ♥
              </span>
            ))}
          </div>
          )}

          <div className={`sky-typewriter-hud__pill sky-typewriter-hud__combo${combo > 1 ? ' is-active' : ''}`}>
            <span aria-hidden="true">⚡</span>
            <span className="sky-typewriter-hud__label">Combo</span>
            <span className="sky-typewriter-hud__value" aria-live="polite">×{Math.max(1, combo)}</span>
          </div>

          {/* which mode this flight is in */}
          <div className={`sky-typewriter-hud__pill sky-typewriter-hud__mode${practice ? ' is-practice' : ''}`}>
            {practice ? L.practice : L.challenge}
          </div>

          {warmUp && status === 'PLAYING' && (
            <div className="sky-typewriter-hud__pill sky-typewriter-hud__warmup">
              <span aria-hidden="true">🛡️</span>
              <span>Warm-Up Safe</span>
              <span className="sky-typewriter-hud__label">
                {warmUpLeft.seconds > 0 ? `${warmUpLeft.seconds}s` : `${warmUpLeft.words} words`}
              </span>
            </div>
          )}
        </div>

        {notice && status === 'PLAYING' && NOTICE_TEXT[notice.kind] && (
          // key = a new toast replays the fade animation (the CSS removes it from view after about 1.8 s)
          <div key={notice.id} className={`sky-typewriter-hud__toast is-${notice.kind}`} role="status">
            {(notice.kind === 'practice-cleared' ? L.cleared : NOTICE_TEXT[notice.kind])}
          </div>
        )}

        {status === 'PLAYING' && (
          <div className="sky-typewriter-hud__actions">
            {practice && (
              <>
                {/* Relaxed / Normal: changes the pace of the words while flying */}
                <button
                  type="button"
                  className="sky-typewriter-hud__pause sky-typewriter-hud__speed"
                  onClick={() => onPracticeSpeed?.(practiceSpeed === 'relaxed' ? 'normal' : 'relaxed')}
                  aria-label={`${L.speed}: ${practiceSpeed === 'relaxed' ? L.relaxed : L.normal}`}
                >
                  <span className="sky-typewriter-hud__label">{L.speed}</span>
                  {practiceSpeed === 'relaxed' ? L.relaxed : L.normal}
                </button>
                <button type="button" className="sky-typewriter-hud__pause sky-typewriter-hud__end" onClick={onEndPractice}>
                  {L.end}
                </button>
              </>
            )}
          <button
            type="button"
            className="sky-typewriter-hud__pause"
            onClick={onTogglePause}
            aria-label={paused ? 'Resume game' : 'Pause game'}
            aria-pressed={paused}
          >
            <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
            {paused ? 'Resume' : 'Pause'}
          </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default memo(SkyTypewriterHUD)
