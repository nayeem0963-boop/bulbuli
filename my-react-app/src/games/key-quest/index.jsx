import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GameFullscreenButton } from '../../arcade/GameFullscreen.jsx'
import { useMuted } from '../../arcade/preferences.js'
import { useGameProgress } from '../../hooks/useGameProgress.js'
import { formatDigits } from '../../utils/mathHeroText.js'
import { useGameChime } from '../../shared/hooks/useGameChime.js'
import { LEVELS } from './content.js'
import { fingerFor, finishRound, isLessonComplete, isLevelUnlocked, isNewBest, levelCount, MODES, roundStats, startRound, typeCharacter } from './engine.js'
import { KEY_QUEST_TEXT } from './text.js'
import './key-quest.css'

const GAME_ID = 'key-quest'
const ROWS = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm']

function Keyboard({ target }) {
  return (
    <div className="kq-keyboard" aria-hidden="true">
      {ROWS.map((row) => (
        <div className="kq-key-row" key={row}>
          {[...row].map((key) => <span className={`kq-key${key === target ? ' is-target' : ''}`} key={key}>{key.toUpperCase()}</span>)}
        </div>
      ))}
      <div className="kq-key-row"><span className={`kq-key is-space${target === ' ' ? ' is-target' : ''}`}>space</span></div>
    </div>
  )
}

export default function KeyQuest({ playerId, language }) {
  const text = KEY_QUEST_TEXT[language] ?? KEY_QUEST_TEXT.en
  const { games, saveGameResult, storageError } = useGameProgress(playerId)
  const { muted, toggleMuted } = useMuted()
  const [mode, setMode] = useState('home')
  const [level, setLevel] = useState(0)
  const [round, setRound] = useState(null)
  const [now, setNow] = useState(0)
  const [feedback, setFeedback] = useState('')
  const roundRef = useRef(null)
  const inputRef = useRef(null)
  const sound = useGameChime(muted)

  const gamesRef = useRef(games)
  useEffect(() => { gamesRef.current = games }, [games])
  const [outcome, setOutcome] = useState({ record: false, unlocked: false })

  const finish = useCallback((finished) => {
    const stats = roundStats(finished, finished.finishedAt)
    const saved = gamesRef.current[GAME_ID] ?? {}
    const record = isNewBest(saved.bestWpm, stats, finished.mode)
    const lessonKey = `${finished.mode}-${finished.level}`
    const cleared = isLessonComplete(finished)
    const lessonStars = cleared ? stats.stars : 0
    const nextLevel = finished.level + 1
    setOutcome({
      record,
      unlocked: cleared && lessonStars >= 2 && nextLevel < levelCount(finished.mode) && !isLevelUnlocked(saved.lessons, finished.mode, nextLevel),
    })
    if (stats.xp > 0) {
      saveGameResult(GAME_ID, (previous) => ({
        ...previous,
        plays: (previous.plays ?? 0) + 1,
        bestStars: { ...previous.bestStars, [finished.mode]: Math.max(previous.bestStars?.[finished.mode] ?? 0, stats.stars) },
        ...(cleared ? { lessons: { ...previous.lessons, [lessonKey]: Math.max(previous.lessons?.[lessonKey] ?? 0, lessonStars) } } : {}),
        ...(record ? { bestWpm: Math.max(previous.bestWpm ?? 0, stats.wpm) } : {}),
      }), stats.xp)
    }
    sound('complete')
  }, [saveGameResult, sound])

  const submit = useCallback((character) => {
    const current = roundRef.current
    if (!current || current.finishedAt !== null || character.length !== 1) return
    const time = Date.now()
    const next = typeCharacter(current, character, time)
    roundRef.current = next
    setRound(next)
    setNow(time)
    if (next.finishedAt !== null) {
      finish(next)
    } else if (next.position === current.position) {
      setFeedback(text.wrong)
      sound('wrong')
    } else {
      setFeedback('')
      sound('correct')
    }
  }, [finish, sound, text.wrong])

  const active = Boolean(round && round.finishedAt === null)
  useEffect(() => {
    if (active) inputRef.current?.focus({ preventScroll: true })
  }, [active])

  useEffect(() => {
    if (!active) return undefined
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.key.length !== 1) return
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('button, a, select, textarea, input:not([data-kq-input])'))) return
      event.preventDefault()
      submit(event.key)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active, submit])

  useEffect(() => {
    if (!active) return undefined
    const timer = window.setInterval(() => {
      const current = roundRef.current
      if (!current || current.finishedAt !== null) return
      const time = Date.now()
      const seconds = MODES[current.mode].seconds
      if (seconds && time >= current.startedAt + seconds * 1000) {
        const finished = finishRound(current, current.startedAt + seconds * 1000)
        roundRef.current = finished
        setRound(finished)
        finish(finished)
      }
      setNow(time)
    }, 250)
    return () => window.clearInterval(timer)
  }, [active, finish])

  const start = (startLevel = level) => {
    const time = Date.now()
    const next = startRound(mode, time, startLevel)
    setLevel(startLevel)
    roundRef.current = next
    setRound(next)
    setNow(time)
    setFeedback('')
    setOutcome({ record: false, unlocked: false })
  }
  const chooseMode = (id) => { setMode(id); setLevel(0) }
  const lessons = games[GAME_ID]?.lessons
  const bestWpm = games[GAME_ID]?.bestWpm ?? 0
  const hasNext = round && isLessonComplete(round) && round.level + 1 < levelCount(round.mode) && isLevelUnlocked(lessons, round.mode, round.level + 1)
  const switchMode = () => { roundRef.current = null; setRound(null); setFeedback('') }
  const stats = round ? roundStats(round, now) : null
  const target = active ? round.prompt[round.position] : null
  const finger = target ? fingerFor(target) : null
  const number = (value) => formatDigits(String(value), language)
  const remaining = active && MODES[round.mode].seconds
    ? Math.max(0, Math.ceil((round.startedAt + MODES[round.mode].seconds * 1000 - now) / 1000))
    : null

  return (
    <div className="kq" lang={language}>
      <header className="kq-header game-fs-header">
        <div><p className="kq-eyebrow">✦ {text.intro}</p><h1>{text.title}</h1></div>
        <div className="kq-header-actions">
          <button type="button" className="kq-icon-button" onClick={toggleMuted} aria-label={muted ? text.soundOn : text.soundOff} aria-pressed={!muted}>{muted ? '🔇' : '🔊'}</button>
          <GameFullscreenButton />
        </div>
      </header>
      {storageError && <p className="kq-error" role="alert">{storageError}</p>}
      {!round ? (
        <section className="kq-panel" aria-labelledby="kq-choose">
          <h2 id="kq-choose">{text.choose}</h2>
          <div className="kq-modes">
            {Object.keys(MODES).map((id, index) => (
              <button type="button" className={`kq-mode${mode === id ? ' is-selected' : ''}`} key={id} onClick={() => chooseMode(id)} aria-pressed={mode === id}>
                <span className="kq-mode-icon" aria-hidden="true">{['⌨️', '📚', '⏱️'][index]}</span>
                <strong>{text[id]}</strong><span>{text[`${id}Hint`]}</span>
                <span className="kq-mode-stars" aria-label={`${text.stars}: ${number(games[GAME_ID]?.bestStars?.[id] ?? 0)}`}>★ {number(games[GAME_ID]?.bestStars?.[id] ?? 0)}</span>
              </button>
            ))}
          </div>
          {levelCount(mode) > 1 && (
            <div className="kq-modes" role="group" aria-label={text.lessons}>
              {LEVELS[mode].map((lesson, index) => {
                const open = isLevelUnlocked(lessons, mode, index)
                const earned = lessons?.[`${mode}-${index}`] ?? 0
                return (
                  <button type="button" key={lesson.id} className={`kq-mode${level === index ? ' is-selected' : ''}`} disabled={!open} aria-pressed={level === index} onClick={() => setLevel(index)}>
                    <strong>{open ? '' : '🔒 '}{text.lesson} {number(index + 1)}</strong>
                    <span>{text.levels[mode][index]}</span>
                    <span className="kq-mode-stars">{'★'.repeat(earned)}{'☆'.repeat(3 - earned)}</span>
                  </button>
                )
              })}
            </div>
          )}
          {mode === 'speed' && <p className="kq-feedback">🏆 {text.bestWpm}: {number(bestWpm)} {text.wpm}</p>}
          <button type="button" className="kq-primary" onClick={() => start()}>{text.start} →</button>
        </section>
      ) : round.finishedAt !== null ? (
        <section className="kq-panel kq-result" aria-labelledby="kq-finished">
          <span className="kq-result-icon" aria-hidden="true">🌟</span>
          <h2 id="kq-finished">{MODES[round.mode].seconds ? text.timeout : text.finished}</h2>
          <p>{text.result}</p>
          {outcome.record && <p className="kq-result-stars" role="status">🏆 {text.newRecord}</p>}
          {isLessonComplete(round) && <p role="status">✅ {text.lessonDone}{outcome.unlocked ? ` ${text.unlocked}` : ''}</p>}
          <p className="kq-result-stars" aria-label={`${text.stars}: ${number(stats.stars)}`}>{'★'.repeat(stats.stars)}{'☆'.repeat(3 - stats.stars)}</p>
          <div className="kq-stats">
            <div><strong>{number(stats.accuracy)}%</strong><span>{text.accuracy}</span></div>
            <div><strong>{number(stats.wpm)}</strong><span>{text.wpm}</span></div>
            <div><strong>{number(stats.words)}</strong><span>{text.wordsTyped}</span></div>
            <div><strong>+{number(stats.xp)}</strong><span>{text.xp}</span></div>
          </div>
          <div className="kq-actions">{hasNext && <button className="kq-primary" type="button" onClick={() => start(round.level + 1)}>{text.nextLesson} →</button>}<button className={hasNext ? 'kq-secondary' : 'kq-primary'} type="button" onClick={() => start()}>{text.again}</button><button className="kq-secondary" type="button" onClick={switchMode}>{text.switch}</button><Link className="kq-secondary" to="/?mode=play-learn&category=language">{text.back}</Link></div>
        </section>
      ) : (
        <section className="kq-panel" aria-label={text[round.mode]}>
          <div className="kq-playing-head"><h2>{text[round.mode]}</h2><button className="kq-secondary" type="button" onClick={switchMode}>{text.switch}</button></div>
          <div className="kq-stats">
            <div><strong>{number(stats.accuracy)}%</strong><span>{text.accuracy}</span></div>
            <div><strong>{number(stats.wpm)}</strong><span>{text.wpm}</span></div>
            <div><strong>{number(stats.words)}</strong><span>{text.wordsTyped}</span></div>
            <div><strong>{number(remaining ?? round.streak)}</strong><span>{remaining === null ? text.streak : `${text.time} (${text.seconds})`}</span></div>
            <div><strong>{number(stats.stars)} ★</strong><span>{text.starsSoFar}</span></div>
            <div><strong>+{number(stats.xp)}</strong><span>{text.xpOnFinish}</span></div>
          </div>
          <div className={`kq-prompt${feedback ? ' is-mistake' : ''}`} aria-label={`${text.next}: ${target === ' ' ? text.space : target}`}>
            {[...round.prompt].map((character, index) => (
              <span key={index} className={index < round.position ? 'is-correct' : index === round.position ? 'is-next' : ''}>{character === ' ' ? '\u00a0' : character}</span>
            ))}
          </div>
          <p className="kq-guide">{text.next}: <strong>{target === ' ' ? text.space : target.toUpperCase()}</strong>{finger && <> · {text.guide}: <strong>{text.fingers[finger]}</strong></>}</p>
          <p className="kq-feedback" role="status">{feedback || '\u00a0'}</p>
          <input ref={inputRef} data-kq-input className="kq-input" aria-label={text.typeLabel} placeholder={text.typeHere} value="" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false" onPaste={(event) => event.preventDefault()} onChange={(event) => { for (const character of event.target.value) submit(character) }} />
          <Keyboard target={target} />
        </section>
      )}
    </div>
  )
}
