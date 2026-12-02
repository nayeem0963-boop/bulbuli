import { useEffect, useRef, useState } from 'react'
import { MochiArt } from '../../avatars/BirdArt.jsx'
import { useMochiSpeech } from '../../arcade/useMochiSpeech.js'
import { useGameProgress } from '../../hooks/useGameProgress.js'
import { formatDigits } from '../../utils/mathHeroText.js'
import { MAX_POINTS, TEST_LENGTH, bandIndex, buildTest, rewardXp, scoreTest } from './engine.js'
import { KINDS } from './questions.js'
import { OptionContent, QuestionFigure } from './figures.jsx'
import { LETTERS, spokenQuestion } from './spoken.js'
import { TEXT } from './text.js'
import './brain-challenge.css'

const GAME_ID = 'brain-challenge'

function Coach({ voice, text, line, listenText }) {
  return (
    <div className="bc-coach" aria-label={text.coach}>
      <MochiArt className="bc-coach-mochi" animated speaking={voice.speaking} />
      <div className="bc-coach-bubble">
        <p>{line}</p>
        <div className="bc-coach-actions">
          <button type="button" onClick={() => (voice.speaking ? voice.stop() : voice.listen(listenText ?? line))}>{voice.speaking ? text.stopListening : text.listen}</button>
          <button type="button" aria-pressed={voice.auto} onClick={voice.toggleAuto} title={voice.auto ? text.spokenOn : text.spokenOff} aria-label={voice.auto ? text.spokenOn : text.spokenOff}>{voice.auto ? '🗣️' : '🤐'}</button>
        </div>
        {voice.noVoice && <small>{text.noVoice}</small>}
      </div>
    </div>
  )
}

export default function BrainChallenge({ playerId, language = 'en' }) {
  const text = TEXT[language] ?? TEXT.en
  const { games, saveGameResult, storageError } = useGameProgress(playerId)
  const voice = useMochiSpeech(language)
  const [phase, setPhase] = useState('intro') // 'intro' | 'test' | 'result'
  const [test, setTest] = useState(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null) // { score, band, xp }
  const [reviewOpen, setReviewOpen] = useState(false)
  const headingRef = useRef(null)
  const number = (value) => formatDigits(String(value), language)
  const bestBand = games[GAME_ID]?.bestBand
  const question = test?.questions[index]

  useEffect(() => { headingRef.current?.focus({ preventScroll: true }) }, [phase, index])

  const start = () => {
    voice.stop()
    setTest(buildTest(Math.floor(Math.random() * 2 ** 31)))
    setIndex(0)
    setAnswers(Array(TEST_LENGTH).fill(null))
    setResult(null)
    setReviewOpen(false)
    setPhase('test')
  }
  const choose = (option) => setAnswers((list) => list.map((value, i) => (i === index ? option : value)))
  const finish = () => {
    voice.stop()
    const score = scoreTest(test, answers)
    const band = bandIndex(score.percent)
    const xp = rewardXp(bestBand, band)
    saveGameResult(GAME_ID, (saved) => ({
      ...saved,
      plays: (saved.plays ?? 0) + 1,
      bestPoints: Math.max(saved.bestPoints ?? 0, score.points),
      bestBand: Math.max(Number.isInteger(saved.bestBand) ? saved.bestBand : -1, band),
    }), xp)
    setResult({ score, band, xp })
    setPhase('result')
    voice.say(`${text.bands[band]}. ${text.bandText[band]}`)
  }
  const next = () => { voice.stop(); if (index < TEST_LENGTH - 1) setIndex(index + 1); else finish() }
  const previous = () => { voice.stop(); setIndex(Math.max(0, index - 1)) }

  if (phase === 'intro') {
    return (
      <div className="bc">
        <header className="bc-header">
          <p className="bc-eyebrow">🧠 {text.tagline}</p>
          <h1 ref={headingRef} tabIndex={-1}>{text.title}</h1>
        </header>
        {storageError && <p className="bc-error" role="alert">{storageError}</p>}
        <section className="bc-card" aria-labelledby="bc-intro-title">
          <h2 id="bc-intro-title">{text.introTitle}</h2>
          <ul className="bc-points">{text.points.map((point) => <li key={point}>{point}</li>)}</ul>
          <p className="bc-note">{text.disclaimer}</p>
          {Number.isInteger(bestBand) && <p className="bc-best">⭐ {text.best(text.bands[bestBand])}</p>}
          <button type="button" className="bc-primary" onClick={start}>{text.start}</button>
        </section>
        <Coach voice={voice} text={text} line={text.introTitle} listenText={`${text.introTitle} ${text.points.join('. ')}.`} />
      </div>
    )
  }

  if (phase === 'test' && question) {
    const answer = answers[index]
    const last = index === TEST_LENGTH - 1
    return (
      <div className="bc">
        <h1 className="bc-sr">{text.title}</h1>
        <header className="bc-progress">
          <div className="bc-progress-text"><strong>{text.progress(number(index + 1), number(TEST_LENGTH))}</strong><span>{text.kinds[question.kind]} · {text.level(number(question.level))}</span></div>
          <div className="bc-bar" role="progressbar" aria-valuemin={1} aria-valuemax={TEST_LENGTH} aria-valuenow={index + 1} aria-label={text.progress(number(index + 1), number(TEST_LENGTH))}><span style={{ width: `${((index + 1) / TEST_LENGTH) * 100}%` }} /></div>
        </header>
        <section className="bc-card bc-question" aria-labelledby="bc-prompt">
          <h2 id="bc-prompt" ref={headingRef} tabIndex={-1}>{question.prompt[language]}</h2>
          <QuestionFigure question={question} language={language} />
          <fieldset className={`bc-options is-${question.kind}`}>
            <legend className="bc-sr">{text.chooseOne}</legend>
            {question.options.map((option, i) => (
              <label key={i} className={`bc-option${answer === i ? ' is-picked' : ''}`}>
                <input type="radio" name={`bc-${question.id}`} checked={answer === i} onChange={() => choose(i)} />
                <span className="bc-letter" aria-hidden="true">{LETTERS[i]}</span>
                <OptionContent question={question} option={option} language={language} />
              </label>
            ))}
          </fieldset>
          <div className="bc-actions">
            <button type="button" className="bc-secondary" disabled={index === 0} onClick={previous}>‹ {text.back}</button>
            <button type="button" className="bc-secondary" onClick={() => voice.speaking ? voice.stop() : voice.listen(spokenQuestion(question, language))}>{voice.speaking ? text.stopListening : text.listen}</button>
            <button type="button" className="bc-primary" disabled={answer === null} onClick={next}>{last ? text.finish : text.next} ›</button>
          </div>
        </section>
      </div>
    )
  }

  // results
  const { score, band, xp } = result
  return (
    <div className="bc">
      <header className="bc-header">
        <p className="bc-eyebrow">{text.resultTitle}</p>
        <h1 ref={headingRef} tabIndex={-1}>{text.bands[band]}</h1>
      </header>
      <section className="bc-card bc-result" aria-label={text.resultTitle}>
        <Coach voice={voice} text={text} line={text.bandText[band]} listenText={`${text.bands[band]}. ${text.bandText[band]}`} />
        <p className="bc-score"><strong>{text.score(number(score.points), number(MAX_POINTS))}</strong> · {text.rightCount(number(score.right), number(score.total))}</p>
        <p className={xp > 0 ? 'bc-xp' : 'bc-note'}>{xp > 0 ? text.xp(number(xp)) : text.noXp}</p>
        <h2>{text.skills}</h2>
        <ul className="bc-skills">
          {KINDS.map((kind) => {
            const row = score.byKind[kind]
            const percent = Math.round((row.points / row.max) * 100)
            return (
              <li key={kind}>
                <span>{text.kinds[kind]}</span>
                <div className="bc-skill-bar" role="img" aria-label={`${text.kinds[kind]}: ${text.score(number(row.points), number(row.max))}`}><span style={{ width: `${percent}%` }} /></div>
                <small>{number(row.points)} / {number(row.max)}</small>
              </li>
            )
          })}
        </ul>
        <p className="bc-note">{text.disclaimer}</p>
        <div className="bc-actions">
          <button type="button" className="bc-primary" onClick={start}>{text.again}</button>
          <button type="button" className="bc-secondary" aria-expanded={reviewOpen} onClick={() => setReviewOpen((open) => !open)}>{reviewOpen ? text.hideReview : text.review}</button>
        </div>
      </section>
      {reviewOpen && (
        <ol className="bc-review" aria-label={text.review}>
          {test.questions.map((item, i) => {
            const picked = answers[i]
            const ok = picked === item.answer
            return (
              <li key={item.id} className={`bc-review-item ${ok ? 'is-right' : 'is-wrong'}`}>
                <h3>{number(i + 1)}. {text.kinds[item.kind]} <span className="bc-chip">{ok ? `✓ ${text.right}` : picked === null ? text.skipped : `✗ ${text.wrong}`}</span></h3>
                <p>{item.prompt[language]}</p>
                <QuestionFigure question={item} language={language} />
                <div className="bc-compare">
                  {!ok && <div><small>{text.yourAnswer}</small>{picked === null ? <span className="bc-option-text">{text.noAnswer}</span> : <span className="bc-mini"><OptionContent question={item} option={item.options[picked]} language={language} /></span>}</div>}
                  <div><small>{text.rightAnswer}</small><span className="bc-mini"><OptionContent question={item} option={item.options[item.answer]} language={language} /></span></div>
                </div>
                <p className="bc-explain">{item.explain[language]}</p>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
