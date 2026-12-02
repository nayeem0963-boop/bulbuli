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
import './iq-test.css'

const GAME_ID = 'iq-test'

function Coach({ voice, text, line, listenText }) {
  return (
    <div className="iq-coach" aria-label={text.coach}>
      <MochiArt className="iq-coach-mochi" animated speaking={voice.speaking} />
      <div className="iq-coach-bubble">
        <p>{line}</p>
        <div className="iq-coach-actions">
          <button type="button" onClick={() => (voice.speaking ? voice.stop() : voice.listen(listenText ?? line))}>{voice.speaking ? text.stopListening : text.listen}</button>
          <button type="button" aria-pressed={voice.auto} onClick={voice.toggleAuto} title={voice.auto ? text.spokenOn : text.spokenOff} aria-label={voice.auto ? text.spokenOn : text.spokenOff}>{voice.auto ? '🗣️' : '🤐'}</button>
        </div>
        {voice.noVoice && <small>{text.noVoice}</small>}
      </div>
    </div>
  )
}

export default function IqTest({ playerId, language = 'en' }) {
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
      <div className="iq">
        <header className="iq-header">
          <p className="iq-eyebrow">🧠 {text.tagline}</p>
          <h1 ref={headingRef} tabIndex={-1}>{text.title}</h1>
        </header>
        {storageError && <p className="iq-error" role="alert">{storageError}</p>}
        <section className="iq-card" aria-labelledby="iq-intro-title">
          <h2 id="iq-intro-title">{text.introTitle}</h2>
          <ul className="iq-points">{text.points.map((point) => <li key={point}>{point}</li>)}</ul>
          <p className="iq-note">{text.disclaimer}</p>
          {Number.isInteger(bestBand) && <p className="iq-best">⭐ {text.best(text.bands[bestBand])}</p>}
          <button type="button" className="iq-primary" onClick={start}>{text.start}</button>
        </section>
        <Coach voice={voice} text={text} line={text.introTitle} listenText={`${text.introTitle} ${text.points.join('. ')}.`} />
      </div>
    )
  }

  if (phase === 'test' && question) {
    const answer = answers[index]
    const last = index === TEST_LENGTH - 1
    return (
      <div className="iq">
        <h1 className="iq-sr">{text.title}</h1>
        <header className="iq-progress">
          <div className="iq-progress-text"><strong>{text.progress(number(index + 1), number(TEST_LENGTH))}</strong><span>{text.kinds[question.kind]} · {text.level(number(question.level))}</span></div>
          <div className="iq-bar" role="progressbar" aria-valuemin={1} aria-valuemax={TEST_LENGTH} aria-valuenow={index + 1} aria-label={text.progress(number(index + 1), number(TEST_LENGTH))}><span style={{ width: `${((index + 1) / TEST_LENGTH) * 100}%` }} /></div>
        </header>
        <section className="iq-card iq-question" aria-labelledby="iq-prompt">
          <h2 id="iq-prompt" ref={headingRef} tabIndex={-1}>{question.prompt[language]}</h2>
          <QuestionFigure question={question} language={language} />
          <fieldset className={`iq-options is-${question.kind}`}>
            <legend className="iq-sr">{text.chooseOne}</legend>
            {question.options.map((option, i) => (
              <label key={i} className={`iq-option${answer === i ? ' is-picked' : ''}`}>
                <input type="radio" name={`iq-${question.id}`} checked={answer === i} onChange={() => choose(i)} aria-label={undefined} />
                <span className="iq-letter" aria-hidden="true">{LETTERS[i]}</span>
                <OptionContent question={question} option={option} language={language} />
              </label>
            ))}
          </fieldset>
          <div className="iq-actions">
            <button type="button" className="iq-secondary" disabled={index === 0} onClick={previous}>‹ {text.back}</button>
            <button type="button" className="iq-secondary" onClick={() => voice.speaking ? voice.stop() : voice.listen(spokenQuestion(question, language))}>{voice.speaking ? text.stopListening : text.listen}</button>
            <button type="button" className="iq-primary" disabled={answer === null} onClick={next}>{last ? text.finish : text.next} ›</button>
          </div>
        </section>
      </div>
    )
  }

  // results
  const { score, band, xp } = result
  return (
    <div className="iq">
      <header className="iq-header">
        <p className="iq-eyebrow">{text.resultTitle}</p>
        <h1 ref={headingRef} tabIndex={-1}>{text.bands[band]}</h1>
      </header>
      <section className="iq-card iq-result" aria-label={text.resultTitle}>
        <Coach voice={voice} text={text} line={text.bandText[band]} listenText={`${text.bands[band]}. ${text.bandText[band]}`} />
        <p className="iq-score"><strong>{text.score(number(score.points), number(MAX_POINTS))}</strong> · {text.rightCount(number(score.right), number(score.total))}</p>
        <p className={xp > 0 ? 'iq-xp' : 'iq-note'}>{xp > 0 ? text.xp(number(xp)) : text.noXp}</p>
        <h2>{text.skills}</h2>
        <ul className="iq-skills">
          {KINDS.map((kind) => {
            const row = score.byKind[kind]
            const percent = Math.round((row.points / row.max) * 100)
            return (
              <li key={kind}>
                <span>{text.kinds[kind]}</span>
                <div className="iq-skill-bar" role="img" aria-label={`${text.kinds[kind]}: ${text.score(number(row.points), number(row.max))}`}><span style={{ width: `${percent}%` }} /></div>
                <small>{number(row.points)} / {number(row.max)}</small>
              </li>
            )
          })}
        </ul>
        <p className="iq-note">{text.disclaimer}</p>
        <div className="iq-actions">
          <button type="button" className="iq-primary" onClick={start}>{text.again}</button>
          <button type="button" className="iq-secondary" aria-expanded={reviewOpen} onClick={() => setReviewOpen((open) => !open)}>{reviewOpen ? text.hideReview : text.review}</button>
        </div>
      </section>
      {reviewOpen && (
        <ol className="iq-review" aria-label={text.review}>
          {test.questions.map((item, i) => {
            const picked = answers[i]
            const ok = picked === item.answer
            return (
              <li key={item.id} className={`iq-review-item ${ok ? 'is-right' : 'is-wrong'}`}>
                <h3>{number(i + 1)}. {text.kinds[item.kind]} <span className="iq-chip">{ok ? `✓ ${text.right}` : picked === null ? text.skipped : `✗ ${text.wrong}`}</span></h3>
                <p>{item.prompt[language]}</p>
                <QuestionFigure question={item} language={language} />
                <div className="iq-compare">
                  {!ok && <div><small>{text.yourAnswer}</small>{picked === null ? <span className="iq-option-text">{text.noAnswer}</span> : <span className="iq-mini"><OptionContent question={item} option={item.options[picked]} language={language} /></span>}</div>}
                  <div><small>{text.rightAnswer}</small><span className="iq-mini"><OptionContent question={item} option={item.options[item.answer]} language={language} /></span></div>
                </div>
                <p className="iq-explain">{item.explain[language]}</p>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
