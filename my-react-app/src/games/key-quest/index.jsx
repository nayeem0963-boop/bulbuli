import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GameFullscreenButton } from '../../arcade/GameFullscreen.jsx'
import { useMuted } from '../../arcade/preferences.js'
import { useGameProgress } from '../../hooks/useGameProgress.js'
import { formatDigits } from '../../utils/mathHeroText.js'
import { levelProgress } from '../../lib/levels.js'
import { KEY_QUEST_ROUND_AWARDED_EVENT, createXpEventId } from '../../lib/xp.js'
import { HOME_DRILLS, LEVELS, WORD_MEANINGS } from './content.js'
import { DIFFICULTY_STAGES, fingerFor, finishRound, getDurationRecord, isLessonComplete, isLevelUnlocked, isNewDurationBest, levelCount, mergeKeyStats, MODES, normalizeSpeedRecords, roundStats, startKeyDrill, startRound, typeCharacter, updateDurationRecord, weakKeysFromStats } from './engine.js'
import { KEY_QUEST_TEXT } from './text.js'
import { completesWord, extraSymbols, nextStreakGoal, splitWords, streakMilestone } from './feedback.js'
import { useKeySounds } from './keySounds.js'
import './key-quest.css'

const GAME_ID = 'key-quest'
const ROWS = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm']
const SPEED_MINUTES = [3, 5, 10, 15, 30]
const FINGER_LEGEND = [['pinky', 'leftPinky'], ['ring', 'leftRing'], ['middle', 'leftMiddle'], ['index', 'leftIndex'], ['thumbs', 'thumbs']]

function nextLessonFor(mode, savedLessons) {
  for (let index = 0; index < levelCount(mode); index += 1) {
    if (!isLevelUnlocked(savedLessons, mode, index)) return null
    const stars = savedLessons?.[`${mode}-${index}`] ?? 0
    if (stars < 2) return { mode, level: index, stars }
  }
  return null
}

function startDrillAtCurrentTime(drill, startDrill) {
  startDrill(drill, Date.now())
}

function Keyboard({ target, introducedKeys = 'qwertyuiopasdfghjkl;zxcvbnm', pressed, onKey, symbols = [], legend }) {
  const tap = (key) => (event) => { event.preventDefault(); onKey?.(key) } // preventDefault keeps focus where it is
  const state = (key) => `${key === target ? ' is-target' : ''}${pressed?.key === key ? (pressed.ok ? ' is-pressed' : ' is-wrong-press') : ''}`
  return (
    <div className="kq-keyboard" aria-hidden="true">
      {ROWS.map((row, index) => (
        <div className={`kq-key-row kq-key-row-${index + 1}`} key={row}>
          {[...row].map((key) => <span data-key={key} onPointerDown={tap(key)} className={`kq-key${index === 1 ? ' is-home-row' : ''}${introducedKeys.includes(key) ? ' is-introduced' : ' is-unintroduced'}${state(key)}${key === 'f' || key === 'j' ? ' has-marker' : ''}${fingerFor(key) ? ` finger-${fingerFor(key)}` : ''}`} key={key}>{key.toUpperCase()}{(key === 'f' || key === 'j') && <i aria-hidden="true" />}</span>)}
        </div>
      ))}
      {symbols.length > 0 && <div className="kq-key-row kq-key-row-symbols">{symbols.map((key) => <span data-key={key} onPointerDown={tap(key)} className={`kq-key is-symbol${state(key)}`} key={key}>{key}</span>)}</div>}
      <div className="kq-key-row"><span data-key=" " onPointerDown={tap(' ')} className={`kq-key is-space finger-thumbs${state(' ')}`}>space</span></div>
      {legend && <div className="kq-legend">{FINGER_LEGEND.map(([id, finger]) => <span key={id} className={`kq-legend-chip finger-${finger}`}>{legend[id]}</span>)}</div>}
    </div>
  )
}

function wordAtPosition(prompt, position) {
  if (!prompt) return ''
  const index = Math.max(0, Math.min(position, prompt.length - 1))
  const start = prompt.lastIndexOf(' ', prompt[index] === ' ' ? index - 1 : index) + 1
  const nextSpace = prompt.indexOf(' ', index)
  const end = nextSpace < 0 ? prompt.length : nextSpace
  return prompt.slice(start, end).replace(/^[^a-z]+|[^a-z]+$/gi, '').toLowerCase()
}

export default function KeyQuest({ playerId, language }) {
  const text = KEY_QUEST_TEXT[language] ?? KEY_QUEST_TEXT.en
  const { games, saveKeyQuestResult, storageError, totalXp } = useGameProgress(playerId)
  const { muted, toggleMuted } = useMuted()
  const [mode, setMode] = useState('home')
  const [screen, setScreen] = useState('dashboard')
  const [speedMinutes, setSpeedMinutes] = useState(3)
  const [level, setLevel] = useState(0)
  const [round, setRound] = useState(null)
  const [now, setNow] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [meaningFor, setMeaningFor] = useState('')
  const [pressed, setPressed] = useState(null) // the last key pressed, for the on-screen keyboard
  const [milestone, setMilestone] = useState(null) // a streak milestone to celebrate for a moment
  const [bestStreak, setBestStreak] = useState(0)
  const [inputFocused, setInputFocused] = useState(true)
  const nextCharRef = useRef(null)
  const roundRef = useRef(null)
  const inputRef = useRef(null)
  const sound = useKeySounds(muted)

  const gamesRef = useRef(games)
  useEffect(() => { gamesRef.current = games }, [games])
  const [outcome, setOutcome] = useState({ record: false, unlocked: false })
  const savedGame = games[GAME_ID] ?? {}
  const lessons = savedGame.lessons ?? {}
  const bestWpm = savedGame.bestWpm ?? 0
  const speedRecords = normalizeSpeedRecords(savedGame.speedRecords)
  const selectedDuration = speedMinutes * 60
  const selectedSpeedRecord = getDurationRecord(speedRecords, selectedDuration)
  const quickSpeedRecord = getDurationRecord(speedRecords, 60)
  const xpProgress = levelProgress(totalXp)
  const totalLessons = levelCount('home') + levelCount('words')
  const completedLessons = ['home', 'words'].reduce((sum, id) => sum + LEVELS[id].filter((_, index) => (lessons[`${id}-${index}`] ?? 0) > 0).length, 0)
  const recommendation = nextLessonFor('home', lessons) ?? nextLessonFor('words', lessons) ?? { mode: 'speed', level: 0, stars: 0 }
  const hasStarted = (savedGame.plays ?? 0) > 0 || completedLessons > 0 || bestWpm > 0
  const modeLessonCounts = {
    home: LEVELS.home.filter((_, index) => (lessons[`home-${index}`] ?? 0) > 0).length,
    words: LEVELS.words.filter((_, index) => (lessons[`words-${index}`] ?? 0) > 0).length,
  }
  const weakKeys = weakKeysFromStats(savedGame.keySkills)

  const finish = useCallback((finished) => {
    const stats = roundStats(finished, finished.finishedAt)
    const saved = gamesRef.current[GAME_ID] ?? {}
    const record = finished.mode === 'speed' && isNewDurationBest(saved.speedRecords, finished.durationSeconds, stats)
    const lessonKey = `${finished.mode}-${finished.level}`
    const cleared = isLessonComplete(finished)
    const lessonStars = cleared ? stats.stars : 0
    const nextLevel = finished.level + 1
    setOutcome({
      record,
      unlocked: cleared && lessonStars >= 2 && nextLevel < levelCount(finished.mode) && !isLevelUnlocked(saved.lessons, finished.mode, nextLevel),
    })
    if (stats.xp > 0 && !finished.practiceOnly) {
      const savedAward = saveKeyQuestResult((previous) => ({
        ...previous,
        plays: (previous.plays ?? 0) + 1,
        bestStars: { ...previous.bestStars, [finished.mode]: Math.max(previous.bestStars?.[finished.mode] ?? 0, stats.stars) },
        ...(cleared ? { lessons: { ...previous.lessons, [lessonKey]: Math.max(previous.lessons?.[lessonKey] ?? 0, lessonStars) } } : {}),
        ...(record ? {
          bestWpm: Math.max(previous.bestWpm ?? 0, stats.wpm),
          speedRecords: updateDurationRecord(previous.speedRecords, finished.durationSeconds, stats, new Date(finished.finishedAt).toISOString()),
        } : {}),
        keySkills: mergeKeyStats(previous.keySkills, stats.keyStats),
      }), {
        eventId: finished.eventId,
        mode: finished.mode,
        durationSeconds: finished.durationSeconds,
        characters: stats.characters,
        mistakes: stats.mistakes,
        stars: stats.stars,
        finishedAt: finished.finishedAt,
      })
      const awarded = {
        ...finished,
        xpStatus: savedAward.actualXp !== null ? 'awarded' : savedAward.queued ? 'pending' : 'unavailable',
        awardedXp: savedAward.actualXp,
      }
      roundRef.current = awarded
      setRound(awarded)
    }
    sound('done')
  }, [saveKeyQuestResult, sound])

  useEffect(() => {
    const onAwarded = (event) => {
      const detail = event.detail
      const current = roundRef.current
      if (!detail || detail.userId !== playerId || detail.eventId !== current?.eventId || current.finishedAt === null) return
      const awarded = detail.rejected
        ? { ...current, xpStatus: 'unavailable', awardedXp: null }
        : { ...current, xpStatus: 'awarded', awardedXp: detail.awarded, starBonusXp: detail.starBonusXp }
      roundRef.current = awarded
      setRound(awarded)
    }
    window.addEventListener(KEY_QUEST_ROUND_AWARDED_EVENT, onAwarded)
    return () => window.removeEventListener(KEY_QUEST_ROUND_AWARDED_EVENT, onAwarded)
  }, [playerId])

  const submit = useCallback((character) => {
    const current = roundRef.current
    if (!current || current.finishedAt !== null || character.length !== 1) return
    const time = Date.now()
    const next = typeCharacter(current, character, time)
    const oldWord = wordAtPosition(current.prompt, current.position)
    const newWord = next.finishedAt === null ? wordAtPosition(next.prompt, next.position) : ''
    if (next.prompt !== current.prompt || oldWord !== newWord) setMeaningFor('')
    roundRef.current = next
    setRound(next)
    setNow(time)
    const wrong = next.mistakes > current.mistakes
    setPressed({ key: character.toLowerCase(), ok: !wrong })
    if (!wrong) {
      setBestStreak((best) => Math.max(best, next.streak))
      const reached = streakMilestone(current.streak, next.streak)
      if (reached) setMilestone({ count: reached, id: time })
    }
    if (next.finishedAt !== null) {
      finish(next)
    } else if (wrong) {
      setFeedback(current.mode === 'speed' ? text.recoverAccuracy : text.wrong)
      sound('typo')
    } else {
      const beforeAccuracy = roundStats(current, time).accuracy
      const afterAccuracy = roundStats(next, time).accuracy
      if (current.mode === 'speed' && next.difficultyStage !== current.difficultyStage) {
        setFeedback(next.difficultyStage > current.difficultyStage ? text.stageAdvanced : text.stageGentler)
      } else if (current.mode === 'speed' && beforeAccuracy < 95 && afterAccuracy >= 95) {
        setFeedback(text.greatAccuracy)
      } else setFeedback('')
      sound(streakMilestone(current.streak, next.streak) ? 'milestone' : completesWord(current.prompt, current.position) ? 'word' : 'key')
    }
  }, [finish, sound, text.greatAccuracy, text.recoverAccuracy, text.stageAdvanced, text.stageGentler, text.wrong])

  const active = Boolean(round && round.finishedAt === null)
  useEffect(() => {
    if (active) inputRef.current?.focus({ preventScroll: true })
  }, [active])

  // the key press and streak celebration only last a moment
  useEffect(() => {
    if (!pressed) return undefined
    const timer = window.setTimeout(() => setPressed(null), pressed.ok ? 160 : 320)
    return () => window.clearTimeout(timer)
  }, [pressed])
  useEffect(() => {
    if (!milestone) return undefined
    const timer = window.setTimeout(() => setMilestone(null), 1700)
    return () => window.clearTimeout(timer)
  }, [milestone])
  // long sentences and stories scroll so the next character is always in view
  const nextPosition = round?.position
  const nextPrompt = round?.prompt
  useEffect(() => {
    if (!active || nextPosition === undefined) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    nextCharRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
  }, [active, nextPosition, nextPrompt])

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
      const seconds = current.durationSeconds === undefined ? MODES[current.mode].seconds : current.durationSeconds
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

  const start = (startLevel = level, startMode = mode, durationSeconds = startMode === 'speed' ? selectedDuration : undefined) => {
    const time = Date.now()
    const next = { ...startRound(startMode, time, startLevel, Math.random, durationSeconds), eventId: createXpEventId() }
    setMode(startMode)
    setLevel(startLevel)
    setScreen('dashboard')
    roundRef.current = next
    setRound(next)
    setNow(time)
    setFeedback('')
    setMeaningFor('')
    setPressed(null)
    setMilestone(null)
    setBestStreak(0)
    setOutcome({ record: false, unlocked: false })
  }
  const startDrill = (drill, time) => {
    const next = startKeyDrill({ ...drill, now: time })
    setMode('home'); setLevel(0); setScreen('dashboard'); roundRef.current = next; setRound(next); setNow(time); setFeedback(''); setPressed(null); setMilestone(null); setBestStreak(0); setOutcome({ record: false, unlocked: false })
  }
  const chooseMode = (id) => {
    setMode(id)
    setLevel(nextLessonFor(id, lessons)?.level ?? 0)
    setScreen('picker')
  }
  const continueLearning = () => recommendation.mode === 'speed'
    ? chooseMode('speed')
    : start(recommendation.level, recommendation.mode)
  const hasNext = round && isLessonComplete(round) && round.level + 1 < levelCount(round.mode) && isLevelUnlocked(lessons, round.mode, round.level + 1)
  const switchMode = () => { roundRef.current = null; setRound(null); setFeedback(''); setScreen('dashboard') }
  const stats = round ? roundStats(round, now) : null
  const target = active ? round.prompt[round.position] : null
  const lessonKind = round ? LEVELS[round.mode]?.[round.level]?.kind : LEVELS[mode]?.[level]?.kind
  const currentWord = active && round.mode === 'words' && lessonKind === 'words' ? wordAtPosition(round.prompt, round.position) : ''
  const vocabulary = currentWord ? WORD_MEANINGS[currentWord] : null
  const speechAvailable = typeof window !== 'undefined' && typeof window.speechSynthesis?.speak === 'function' && typeof SpeechSynthesisUtterance !== 'undefined'
  const pronounceWord = (word) => {
    if (!speechAvailable) return
    try {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(word)
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    } catch {
      // Speech is optional; the typing lesson remains fully playable without it.
    }
  }
  const finger = target ? fingerFor(target) : null
  const number = (value) => formatDigits(String(value), language)
  const roundSeconds = round ? (round.durationSeconds === undefined ? MODES[round.mode].seconds : round.durationSeconds) : null
  const remaining = active && roundSeconds
    ? Math.max(0, Math.ceil((round.startedAt + roundSeconds * 1000 - now) / 1000))
    : null
  const promptProgress = round ? Math.round(round.position / round.prompt.length * 100) : 0
  const timeProgress = remaining === null ? null : Math.max(0, Math.min(100, remaining / roundSeconds * 100))
  const elapsedSeconds = round && active ? Math.max(0, Math.floor((now - round.startedAt) / 1000)) : round ? Math.max(0, Math.floor(((round.finishedAt ?? now) - round.startedAt) / 1000)) : 0
  const nextSpeedDuration = (duration) => duration < 1800 ? ({ 60: 180, 180: 300, 300: 600, 600: 900, 900: 1800 }[duration] ?? 1800) : 1800
  const durationMinutes = (duration) => Math.max(1, Math.round(duration / 60))
  const clockText = (seconds) => `${number(Math.floor(seconds / 60)).padStart(2, '0')}:${number(seconds % 60).padStart(2, '0')}`
  const speedDurationText = round?.mode === 'speed' ? text.durationValue.replace('{count}', number(durationMinutes(round.durationSeconds))) : ''
  const stageForRound = round?.mode === 'speed' ? (round.finishedAt === null ? round.difficultyStage : round.highestDifficulty ?? round.difficultyStage) : 1
  const stageLabel = text.difficultyStages[DIFFICULTY_STAGES[stageForRound]]
  const lessonName = round?.practiceOnly ? text.drillNames[round.drillId] ?? text.drills : round && levelCount(round.mode) > 1 ? text.levels[round.mode][round.level] : text[round?.mode ?? mode]
  const timeUrgent = remaining !== null && remaining <= 10
  const symbols = active && target ? extraSymbols(round.prompt) : []
  const focusInput = () => inputRef.current?.focus({ preventScroll: true })
  const tapKey = (key) => { focusInput(); submit(key) }
  const promptWords = round ? splitWords(round.prompt) : []
  const currentWordStart = promptWords.find((word) => round.position >= word.start && round.position <= word.start + word.text.length)?.start ?? -1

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
      {!round && screen === 'dashboard' ? (
        <section className="kq-panel kq-dashboard" aria-labelledby="kq-dashboard-title">
          <section className="kq-welcome" aria-label={text.welcome}>
            <div className="kq-welcome-copy">
              <p className="kq-quest-kicker">✦ {text.welcome}</p>
              <h2 id="kq-dashboard-title">{text.dashboardTitle}</h2>
              <p>{text.welcomeSubtitle}</p>
              <span className="kq-level-chip">🏅 {text.learnerLevel.replace('{level}', number(xpProgress.level))}</span>
            </div>
            <div className="kq-welcome-art" aria-hidden="true">
              <span className="kq-art-sparkle">✦</span><b>K</b><b>Q</b><span className="kq-art-star">★</span>
            </div>
          </section>

          <section className="kq-continue-card" aria-labelledby="kq-continue-title">
            <span className="kq-continue-icon" aria-hidden="true">🧭</span>
            <div className="kq-continue-copy">
              <p className="kq-quest-kicker">{text.nextActivity}</p>
              <h3 id="kq-continue-title">{hasStarted ? text.continueLearning : text.startAdventure}</h3>
              <p>{recommendation.mode === 'speed'
                ? text.speed
                : `${text[recommendation.mode]} · ${text.lesson} ${number(recommendation.level + 1)}: ${text.levels[recommendation.mode][recommendation.level]}`}</p>
            </div>
            <button className="kq-primary" type="button" onClick={continueLearning}>{hasStarted ? text.continueButton : text.startAdventure} →</button>
          </section>

          <section aria-labelledby="kq-practice-title">
            <div className="kq-section-heading"><div><p className="kq-quest-kicker">{text.choose}</p><h3 id="kq-practice-title">{text.practiceModes}</h3></div></div>
            <div className="kq-practice-grid">
              {Object.keys(MODES).map((id, index) => {
                const modeProgress = id === 'speed'
                  ? (bestWpm > 0 ? text.speedBest.replace('{wpm}', number(bestWpm)) : text.notStarted)
                  : text.lessonProgress.replace('{count}', number(modeLessonCounts[id])).replace('{total}', number(LEVELS[id].length))
                const fill = id === 'speed' ? 0 : Math.round(modeLessonCounts[id] / LEVELS[id].length * 100)
                return (
                  <button type="button" className={`kq-practice-card kq-practice-${id}${recommendation.mode === id ? ' is-recommended' : ''}`} key={id} onClick={() => chooseMode(id)}>
                    {recommendation.mode === id && <span className="kq-badge">{text.recommended}</span>}
                    <span className="kq-mode-icon" aria-hidden="true">{['⌨️', '📚', '⏱️'][index]}</span>
                    <strong>{text[id]}</strong>
                    <span className="kq-practice-description">{text[`${id}Hint`]}</span>
                    {id !== 'speed' && <span className="kq-mini-progress" aria-hidden="true"><span style={{ width: `${fill}%` }} /></span>}
                    <span className="kq-practice-progress">{modeProgress}</span>
                    <span className="kq-practice-action">{text.enterMode} <span aria-hidden="true">→</span></span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="kq-summary-section" aria-labelledby="kq-summary-title">
            <h3 id="kq-summary-title">{text.yourProgress}</h3>
            <div className="kq-progress-summary">
              <div><span>{text.totalXp}</span><strong>{number(totalXp)}</strong></div>
              <div><span>{text.learnerLevelLabel}</span><strong>{number(xpProgress.level)}</strong></div>
              <div><span>{text.lessonsCompleted}</span><strong>{number(completedLessons)} / {number(totalLessons)}</strong></div>
              <div><span>{text.bestWpm}</span><strong>{bestWpm > 0 ? `${number(bestWpm)} ${text.wpm}` : '—'}</strong></div>
            </div>
            <div className="kq-level-progress-label"><span>{text.levelProgress}</span><span>{number(xpProgress.xpToNextLevel)} {text.xpToNext}</span></div>
            <div className="kq-level-progress" role="progressbar" aria-label={text.levelProgress} aria-valuemin="0" aria-valuemax="100" aria-valuenow={xpProgress.percent}><span style={{ width: `${xpProgress.percent}%` }} /></div>
            <p className="kq-device-note">{text.deviceNote}</p>
          </section>

        </section>
      ) : !round ? (
        <section className="kq-panel kq-picker" aria-labelledby="kq-choose">
          <div className="kq-picker-heading">
            <button type="button" className="kq-secondary" onClick={switchMode}>← {text.backToDashboard}</button>
            <p className="kq-quest-kicker">{text.choose}</p>
            <h2 id="kq-choose">{text[mode]}</h2>
            <p>{text[`${mode}Hint`]}</p>
          </div>
          {levelCount(mode) > 1 && (
            <div className="kq-modes" role="group" aria-label={text.lessons}>
              {LEVELS[mode].map((lesson, index) => {
                const open = isLevelUnlocked(lessons, mode, index)
                const earned = lessons?.[`${mode}-${index}`] ?? 0
                const current = nextLessonFor(mode, lessons)?.level === index
                const status = !open ? text.locked : earned >= 2 ? text.lessonBest : current ? text.currentLesson : text.available
                return (
                  <button type="button" key={lesson.id} className={`kq-mode${level === index ? ' is-selected' : ''}${!open ? ' is-locked' : ''}${current ? ' is-current' : ''}`} disabled={!open} aria-pressed={level === index} onClick={() => setLevel(index)}>
                    <span className="kq-lesson-state">{!open && <span aria-hidden="true">🔒 </span>}{status}</span>
                    <strong>{open ? '' : '🔒 '}{text.lesson} {number(index + 1)}</strong>
                    <span>{text.levels[mode][index]}</span>
                    {earned === 1 && current && <span className="kq-lesson-unlock-hint">{text.earnTwoStars}</span>}
                    <span className="kq-mode-stars" role="img" aria-label={`${text.stars}: ${number(earned)} / 3`}><span aria-hidden="true">{'★'.repeat(earned)}{'☆'.repeat(3 - earned)}</span></span>
                  </button>
                )
              })}
            </div>
          )}
          {mode === 'speed' && <div className="kq-duration-picker" aria-label={text.duration}>
            <strong>{text.duration}</strong>
            <button type="button" className="kq-duration kq-quick-challenge" onClick={() => start(0, 'speed', 60)}>⚡ {text.quickChallenge} · {number(1)} {text.minutes}{quickSpeedRecord ? ` · ${number(quickSpeedRecord.wpm)} ${text.wpm}` : ''}</button>
            <div role="group" aria-label={text.standardChallenges}>{SPEED_MINUTES.map((minutes) => <button key={minutes} type="button" className={`kq-duration${speedMinutes === minutes ? ' is-selected' : ''}`} aria-pressed={speedMinutes === minutes} onClick={() => setSpeedMinutes(minutes)}>{number(minutes)} {text.minutes}</button>)}</div>
            <p className="kq-duration-record">{selectedSpeedRecord ? text.durationPersonalBest.replace('{wpm}', number(selectedSpeedRecord.wpm)).replace('{duration}', number(speedMinutes)) : text.noDurationRecord}</p>
          </div>}
          {mode === 'home' && <>
            <section className="kq-home-academy" aria-labelledby="kq-home-position-title">
              <h3 id="kq-home-position-title">{text.homePosition}</h3><p>{text.homePositionHint}</p>
              <div className="kq-hands"><div><strong>{text.leftHand}</strong><p>{['leftPinky','leftRing','leftMiddle','leftIndex'].map((fingerKey) => <span key={fingerKey}><b>{text.fingers[fingerKey]}</b>: {Object.entries({ a:'leftPinky',s:'leftRing',d:'leftMiddle',f:'leftIndex' }).find(([, f]) => f === fingerKey)?.[0].toUpperCase()}</span>)}</p></div><div><strong>{text.rightHand}</strong><p>{['rightIndex','rightMiddle','rightRing','rightPinky'].map((fingerKey) => <span key={fingerKey}><b>{text.fingers[fingerKey]}</b>: {Object.entries({ j:'rightIndex',k:'rightMiddle',l:'rightRing',';':'rightPinky' }).find(([, f]) => f === fingerKey)?.[0].toUpperCase()}</span>)}</p></div></div>
              <p className="kq-marker-note">✦ {text.fingerMarkers} {text.returnHome}</p>
            </section>
            <section className="kq-drills" aria-labelledby="kq-drills-title"><h3 id="kq-drills-title">{text.drills}</h3><p>{text.drillsHint}</p><div className="kq-drill-grid">{HOME_DRILLS.map((drill) => <button type="button" className="kq-drill" key={drill.id} onClick={() => startDrill(drill, Date.now())}><strong>{text.drillNames[drill.id]}</strong><span>{number(drill.length)} {text.keysToType}</span></button>)}</div>{weakKeys.length > 0 && <button className="kq-weak-drill" type="button" onClick={() => startDrillAtCurrentTime({ id: 'weak-keys', keys: weakKeys.join(''), length: Math.max(4, Math.min(12, weakKeys.length * 3)), strategy: 'mix' }, startDrill)}><strong>{text.weakKeyPractice}</strong><span>{text.weakKeysLabel}: {weakKeys.map((key) => key.toUpperCase()).join(' · ')}</span></button>}</section>
          </>}
          <div className="kq-quest-card"><span aria-hidden="true">🧭</span><div><strong>{text.currentQuest}: {levelCount(mode) > 1 ? text.levels[mode][level] : text[mode]}</strong><p>{lessonKind === 'sentences' ? text.sentenceGoal : lessonKind === 'stories' ? text.storyGoal : text.questGoal}</p></div></div>
          <button type="button" className="kq-primary" onClick={() => start()}>{text.start} →</button>
        </section>
      ) : round.finishedAt !== null ? (
        <section className="kq-panel kq-result" aria-labelledby="kq-finished">
          <span className="kq-result-icon" aria-hidden="true">🌟</span>
          <h2 id="kq-finished">{round.practiceOnly ? text.drillComplete : round.mode === 'speed' ? text.timeout : text.lessonTimerDone}</h2>
          <p>{text.result}</p>
          {outcome.record && round.mode !== 'speed' && <p className="kq-result-stars" role="status">🏆 {text.newRecord}</p>}
          {isLessonComplete(round) && <p role="status">✅ {text.lessonDone}{outcome.unlocked ? ` ${text.unlocked}` : ''}</p>}
          {!round.practiceOnly && <p className="kq-result-stars" aria-label={`${text.stars}: ${number(stats.stars)}`}>{'★'.repeat(stats.stars)}{'☆'.repeat(3 - stats.stars)}</p>}
          {round.practiceOnly && <p className="kq-drill-note">{text.practiceOnly}</p>}
          <div className="kq-stats">
            {round.mode === 'speed' && <>
              <div><strong>{speedDurationText}</strong><span>{text.challengeLength}</span></div>
              <div><strong>{number(stats.characters)}</strong><span>{text.correctCharacters}</span></div>
              <div><strong>{number(stats.mistakes)}</strong><span>{text.errors}</span></div>
              <div><strong>{stageLabel}</strong><span>{text.difficultyReached}</span></div>
            </>}
            <div><strong>{number(stats.accuracy)}%</strong><span>{text.accuracy}</span></div>
            <div><strong>{number(stats.wpm)}</strong><span>{text.wpm}</span></div>
            <div><strong>{number(stats.words)}</strong><span>{text.wordsTyped}</span></div>
            <div><strong>{number(bestStreak)}</strong><span>{text.bestStreak}</span></div>
            <div><strong>{round.xpStatus === 'pending' ? text.xpWaitingValue : round.xpStatus === 'unavailable' ? text.xpUnavailableValue : `+${number(round.awardedXp ?? stats.xp)}`}</strong><span>{round.xpStatus === 'pending' ? text.xpPending : round.xpStatus === 'unavailable' ? text.xpUnavailable : text.xp}</span></div>
            {(lessonKind === 'sentences' || lessonKind === 'stories') && <div><strong>{number(stats.completedPrompts)}</strong><span>{lessonKind === 'stories' ? text.storiesCompleted : text.sentencesCompleted}</span></div>}
          </div>
          {round.mode === 'speed' && <div className="kq-speed-result">
            {outcome.record
              ? <p className="kq-result-stars" role="status">🏆 {text.newDurationRecord.replace('{duration}', number(durationMinutes(round.durationSeconds)))}</p>
              : <p>{getDurationRecord(games[GAME_ID]?.speedRecords, round.durationSeconds)
                ? text.durationBest.replace('{wpm}', number(getDurationRecord(games[GAME_ID]?.speedRecords, round.durationSeconds).wpm))
                : text.noDurationRecord}</p>}
            <p>{text.suggestedChallenge.replace('{duration}', number(durationMinutes(nextSpeedDuration(round.durationSeconds))))}</p>
          </div>}
          {stats.missedKeys.length > 0 && <div className="kq-review"><h3>{text.reviewKeys}</h3><ul>{stats.missedKeys.map(({ key, count }) => <li key={key}><kbd>{key === ' ' ? text.space : key.toUpperCase()}</kbd><span>{text.missedKeyCount.replace('{count}', number(count))}</span></li>)}</ul></div>}
          {stats.missedWords.length > 0 && <div className="kq-review"><h3>{text.wordsToReview}</h3><ul>{stats.missedWords.map(({ word, count }) => <li key={word}><kbd>{word}</kbd><span>{text.missedWordCount.replace('{count}', number(count))}</span></li>)}</ul></div>}
          <div className="kq-actions">{round.mode === 'speed' && <button className="kq-primary" type="button" onClick={() => start(0, 'speed', nextSpeedDuration(round.durationSeconds))}>{text.suggestedChallenge.replace('{duration}', number(durationMinutes(nextSpeedDuration(round.durationSeconds))))} →</button>}{hasNext && <button className="kq-primary" type="button" onClick={() => start(round.level + 1)}>{text.nextLesson} →</button>}<button className={hasNext || round.mode === 'speed' ? 'kq-secondary' : 'kq-primary'} type="button" onClick={round.practiceOnly ? () => startDrill({ id: round.drillId, keys: round.drillKeys, length: round.drillLength, strategy: round.drillStrategy }, Date.now()) : () => start(round.level, round.mode, round.mode === 'speed' ? round.durationSeconds : undefined)}>{text.again}</button><button className="kq-secondary" type="button" onClick={switchMode}>{text.backToDashboard}</button><Link className="kq-secondary" to="/?mode=play-learn&category=language">{text.back}</Link></div>
        </section>
      ) : (
        <section className="kq-panel" aria-label={text[round.mode]}>
          <div className="kq-playing-head">
            <div><p className="kq-quest-kicker">{text.currentQuest}</p><h2>{lessonName}</h2></div>
            <button className="kq-secondary kq-back" type="button" onClick={switchMode}><span aria-hidden="true">←</span> {text.backToDashboard}</button>
          </div>
          <div className="kq-live-chips">
            <span className={`kq-chip kq-chip-streak${round.streak >= 5 ? ' is-hot' : ''}`} title={`${text.nextGoal}: ${number(nextStreakGoal(round.streak))}`}>
              <span aria-hidden="true">🔥</span><strong>{number(round.streak)}</strong> {text.streakLabel}
            </span>
            {remaining !== null && round.mode !== 'speed' && <span className={`kq-chip kq-chip-time${timeUrgent ? ' is-urgent' : ''}`}><span aria-hidden="true">⏱</span><strong>{clockText(remaining)}</strong></span>}
            <span className="kq-chip kq-chip-goal">{text.nextGoal}: <strong>{number(nextStreakGoal(round.streak))}</strong></span>
          </div>
          <div className="kq-milestone-slot" aria-live="polite">
            {milestone && <p key={milestone.id} className="kq-milestone" role="status">✨ {text.streakMilestone.replace('{count}', number(milestone.count))}</p>}
          </div>
          {round.mode === 'speed' ? <div className="kq-stats kq-speed-live">
            <div><strong>{number(stats.accuracy)}%</strong><span>{text.accuracy}</span></div>
            <div><strong>{number(stats.wpm)}</strong><span>{text.wpm}</span></div>
            <div><strong>{number(stats.mistakes)}</strong><span>{text.errors}</span></div>
            <div><strong>{text.elapsedRemaining.replace('{elapsed}', clockText(elapsedSeconds)).replace('{remaining}', clockText(remaining ?? 0))}</strong><span>{text.progress}</span></div>
            <div><strong>{stageLabel}</strong><span>{text.difficulty}</span></div>
          </div> : <div className="kq-stats">
            <div><strong>{number(stats.accuracy)}%</strong><span>{text.accuracy}</span></div>
            <div><strong>{number(stats.wpm)}</strong><span>{text.wpm}</span></div>
            <div><strong>{number(stats.words)}</strong><span>{text.wordsTyped}</span></div>
            <div><strong>{number(remaining ?? round.streak)}</strong><span>{remaining === null ? text.streak : `${text.time} (${text.seconds})`}</span></div>
            <div><strong>{number(stats.stars)} ★</strong><span>{text.starsSoFar}</span></div>
            <div><strong>+{number(stats.xp)}</strong><span>{round.mode === 'speed' ? text.xpPotential : text.xpOnFinish}</span></div>
            {(lessonKind === 'sentences' || lessonKind === 'stories') && <div><strong>{number(round.bankedPrompts ?? 0)}</strong><span>{lessonKind === 'stories' ? text.storiesCompleted : text.sentencesCompleted}</span></div>}
          </div>}
          {(lessonKind === 'sentences' || lessonKind === 'stories') && <p className="kq-quest-instruction">{lessonKind === 'stories' ? text.storyGoal : text.sentenceGoal}</p>}
          <div className="kq-progress-wrap">
            <div className="kq-progress-label"><span>{text.progress}</span><strong>{number(promptProgress)}%</strong></div>
            <div className="kq-progress" role="progressbar" aria-label={text.progress} aria-valuemin="0" aria-valuemax="100" aria-valuenow={promptProgress}>
              <span style={{ width: `${promptProgress}%` }} />
            </div>
            {timeProgress !== null && <div className="kq-time-progress" role="progressbar" aria-label={text.time} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(timeProgress)}><span style={{ width: `${timeProgress}%` }} /></div>}
          </div>
          <div className={`kq-prompt${feedback ? ' is-mistake' : ''}${pressed && !pressed.ok ? ' is-shake' : ''}${lessonKind === 'stories' ? ' is-story' : lessonKind === 'sentences' ? ' is-sentence' : ''}`} onPointerDown={focusInput} aria-label={`${text.next}: ${target === ' ' ? text.space : target}`}>
            {promptWords.map((word) => (
              <span key={word.start} className={`kq-word${word.start === currentWordStart ? ' is-current-word' : word.start < currentWordStart ? ' is-done-word' : ''}`}>
                {[...word.text].map((character, offset) => {
                  const index = word.start + offset
                  return <span key={index} ref={index === round.position ? nextCharRef : undefined} className={index < round.position ? 'is-correct' : index === round.position ? 'is-next' : ''}>{character}</span>
                })}
                {word.start + word.text.length < round.prompt.length && <span className={`kq-space${round.position === word.start + word.text.length ? ' is-next' : round.position > word.start + word.text.length ? ' is-correct' : ''}`} ref={round.position === word.start + word.text.length ? nextCharRef : undefined}>{' '}</span>}
              </span>
            ))}
          </div>
          <div className={`kq-guide${finger ? ` finger-${finger}` : ''}`}>
            <span className="kq-guide-key" aria-hidden="true">{target === ' ' ? '␣' : target.toUpperCase()}</span>
            <span className="kq-guide-copy">
              <span className="kq-guide-label">{text.next}: <strong>{target === ' ' ? text.space : target.toUpperCase()}</strong></span>
              {finger && <span className="kq-guide-finger">{text.guide}: <strong>{text.fingers[finger]}</strong></span>}
            </span>
          </div>
          {vocabulary && <div className="kq-vocabulary-tools">
            <button type="button" className="kq-secondary" aria-expanded={meaningFor === currentWord} onClick={() => setMeaningFor(meaningFor === currentWord ? '' : currentWord)}>{meaningFor === currentWord ? text.hideMeaning : text.meaningButton}</button>
            <button type="button" className="kq-secondary" onClick={() => pronounceWord(currentWord)} disabled={!speechAvailable}>{text.speakWord}</button>
            {!speechAvailable && <small>{text.speechUnavailable}</small>}
            {meaningFor === currentWord && <div className="kq-word-meaning" role="note"><p><strong>{text.meaningLabel}:</strong> {vocabulary.meaning}</p><p><strong>{text.exampleLabel}:</strong> {vocabulary.example}</p></div>}
          </div>}
          <p className="kq-feedback" role="status">{feedback || '\u00a0'}</p>
          <input ref={inputRef} data-kq-input className={`kq-input${inputFocused ? '' : ' is-idle'}`} aria-label={text.typeLabel} placeholder={inputFocused ? text.typeHere : text.tapToKeepTyping} value="" inputMode="text" enterKeyHint="done" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false" onFocus={() => setInputFocused(true)} onBlur={() => setInputFocused(false)} onPaste={(event) => event.preventDefault()} onChange={(event) => { for (const character of event.target.value) submit(character) }} />
          <p className="kq-tap-hint">{text.tapKeysHint}</p>
          <Keyboard target={target?.toLowerCase()} pressed={pressed} onKey={tapKey} symbols={symbols} legend={text.fingerLegend} introducedKeys={round.practiceOnly ? 'asdfjkl;' : round.mode === 'home' ? LEVELS.home[round.level].introduced : 'qwertyuiopasdfghjkl;zxcvbnm'} />
        </section>
      )}
    </div>
  )
}
