import CountingPlayground from './CountingPlayground.jsx'
import { speakCounting } from './countingAudio.js'
import { useMuted } from '../../arcade/preferences.js'
import Basket from './Basket.jsx'
import { useEffect, useRef, useState } from 'react'
import LessonFrame from '../lessons/LessonFrame.jsx'
import { MAX_COUNT, GUIDED_COUNTS, createIndependentQuestions, isCountingAnswer, summarizeCounting } from './counting.js'
import { COUNTING_TEXT } from './countingText.js'
import './counting.css'

export default function CountingLesson({ language, backTo }) {
  const copy = COUNTING_TEXT[language]
  const { muted } = useMuted()
  const [speakCounts, setSpeakCounts] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const [talking, setTalking] = useState(false)
  const talkTimer = useRef(0)
  useEffect(() => () => clearTimeout(talkTimer.current), [])
  const [mistakes, setMistakes] = useState(0)
  const [step, setStep] = useState(0)
  const [quantity, setQuantity] = useState(3)
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [firstTry, setFirstTry] = useState(null)
  const [guidedAnswers, setGuidedAnswers] = useState([])
  const [independentAnswers, setIndependentAnswers] = useState([])
  const [questions, setQuestions] = useState([])
  const heading = useRef(null)
  const retryOption = useRef(null)
  const nextAction = useRef(null)
  const guided = step === 2
  const independent = step === 3
  const practice = guided || independent
  const questionSet = guided ? GUIDED_COUNTS : questions
  const count = questionSet[index]
  const narration = step === 0 ? copy.discover : step === 1 ? copy.understand : copy.howMany
  const say = (line) => {
    setAudioError(false)
    speakCounting(line, language, () => setAudioError(true))
    // Mochi moves her beak for about as long as the line takes to say
    setTalking(true)
    clearTimeout(talkTimer.current)
    talkTimer.current = setTimeout(() => setTalking(false), 700 + line.length * 65)
  }
  function changeQuantity(delta) {
    const amount = Math.max(0, Math.min(5, quantity + delta))
    if (amount === quantity) return
    setQuantity(amount)
    if (speakCounts && !muted) say(copy.countWords[amount])
  }
  const correct = feedback === 'correct'

  useEffect(() => {
    heading.current?.focus()
  }, [step, index])

  useEffect(() => {
    if (feedback === 'retry') retryOption.current?.focus()
    if (feedback === 'correct') nextAction.current?.focus()
  }, [feedback])

  const clearQuestion = () => {
    setChoice(null)
    setFeedback(null)
    setFirstTry(null)
    setMistakes(0)
  }

  const advance = () => {
    clearQuestion()
    if (practice && index < questionSet.length - 1) {
      setIndex(index + 1)
    } else {
      if (guided) setQuestions(createIndependentQuestions())
      setIndex(0)
      setStep(step + 1)
    }
  }

  const submit = (event) => {
    event.preventDefault()
    if (choice === null || correct) return
    if (independent) {
      setIndependentAnswers((answers) => [...answers, { count, answer: choice }])
      advance()
      return
    }
    const initialAnswer = firstTry ?? choice
    setFirstTry(initialAnswer)
    if (isCountingAnswer(count, choice)) {
      setGuidedAnswers((answers) => [...answers, { count, answer: initialAnswer }])
      setFeedback('correct')
    } else {
      setChoice(null)
      setFeedback('retry')
      setMistakes((tries) => tries + 1)
    }
  }

  const restart = () => {
    clearQuestion()
    setStep(0)
    setIndex(0)
    setQuantity(3)
    setGuidedAnswers([])
    setIndependentAnswers([])
    setQuestions([])
  }

  const guidedResult = summarizeCounting(guidedAnswers)
  const independentResult = summarizeCounting(independentAnswers)

  const audioControls = (
    <div className="counting-controls">
      <button className="counting-listen" type="button" onClick={() => say(narration)}>
        <span className="counting-listen-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" />
          </svg>
        </span>
        {copy.listen}
      </button>
      {step === 1 && <button type="button" aria-pressed={speakCounts} onClick={() => setSpeakCounts(!speakCounts)}>{copy.sound}</button>}
      {audioError && <p role="status">{copy.soundUnavailable}</p>}
    </div>
  )

  const feedbackLine = guided ? (correct ? copy.right(count) : feedback === 'retry' ? (mistakes >= 2 ? copy.stepsHint : copy.tip) : '') : ''

  const title = (
    <h3 tabIndex={-1} ref={heading} data-counting-step={step}>
      {copy.stages[step]}
      {practice && <span className="counting-question-number"> · {copy.question(index + 1, questionSet.length)}</span>}
    </h3>
  )

  const stage = step === 0 ? (
    <div className="counting-showcase">
      <Basket count={quantity} copy={copy} numbered />
      <p className="counting-total">{copy.total(quantity)}</p>
    </div>
  ) : step === 1 ? (
    <CountingPlayground copy={copy} quantity={quantity} changeQuantity={changeQuantity} />
  ) : practice ? (
    <div className={guided && feedback === 'retry' ? 'counting-hint-glow' : undefined}>
      <Basket count={count} copy={copy} />
      {guided && feedback === 'retry' && mistakes >= 2 && (
        <ol className="counting-hint-steps" aria-label={copy.stepsHint}>
          {Array.from({ length: count }, (_, index) => <li key={index}>{index + 1}</li>)}
        </ol>
      )}
    </div>
  ) : (
    <>
      <div className="lesson-review-scores">
        <p>{copy.guidedResult(guidedResult.correct, guidedResult.total)}</p>
        <p>{copy.independentResult(independentResult.correct, independentResult.total)}</p>
      </div>
      <details className="lesson-review-details">
        <summary>{copy.stages[3]}</summary>
        <ol className="counting-review">
          {independentAnswers.map(({ count: actual, answer }, question) => (
            <li key={question}>{copy.answerReview(question + 1, answer, actual)}</li>
          ))}
        </ol>
      </details>
    </>
  )

  const coach = (
    <>
      {title}
      {step < 4 && <p>{narration}</p>}
      {step === 2 && <p>{copy.choose}</p>}
      {step === 3 && <p>{copy.independent}</p>}
      {step === 4 && independentResult.correct < independentResult.total && <p>{copy.reviewTip}</p>}
      {step < 4 && audioControls}
    </>
  )

  const actions = step < 2 ? (
    <button className="lesson-primary" type="button" onClick={advance}>{copy.continue}</button>
  ) : practice ? (
    <>
      <form onSubmit={submit}>
        <fieldset disabled={correct}>
          <legend>{copy.howMany}</legend>
          <div className="counting-options">
            {Array.from({ length: guided ? 5 : MAX_COUNT + 1 }, (_, offset) => {
              const value = guided ? offset + 1 : offset
              return (
                <label key={value}>
                  <input type="radio" name="counting-answer" value={value} checked={choice === value}
                    ref={offset === 0 ? retryOption : undefined}
                    onChange={() => { setChoice(value); setFeedback(null) }} />
                  <span>{value}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
        {guided && <p className="counting-feedback" role="status">{feedbackLine}</p>}
        {!correct && <button type="submit" className="lesson-primary" disabled={choice === null}>{guided ? copy.check : copy.submit}</button>}
      </form>
      {correct && (
        <button ref={nextAction} type="button" className="lesson-primary" onClick={advance}>
          {index === questionSet.length - 1 ? copy.continue : copy.next}
        </button>
      )}
    </>
  ) : (
    <button type="button" className="lesson-primary" onClick={restart}>{copy.restart}</button>
  )

  return (
    <LessonFrame backTo={backTo} copy={copy} step={step} className="counting-lesson" data-counting-lesson
      stage={stage} coach={coach} actions={actions} speaking={talking} />
  )
}
