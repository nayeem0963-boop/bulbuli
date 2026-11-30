import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MAX_COUNT, GUIDED_COUNTS, createIndependentQuestions, isCountingAnswer, summarizeCounting } from './counting.js'
import { COUNTING_TEXT } from './countingText.js'
import './counting.css'

function Basket({ count, copy }) {
  if (count === 0) return <p className="counting-basket counting-empty">{copy.empty}</p>
  return (
    <ul className="counting-basket" role="list" aria-label={copy.collection}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} data-counting-object>
          <svg viewBox="0 0 40 40" role="img" aria-label={copy.apple}>
            <path d="M20 13c-8-7-17-1-16 8 1 9 5 15 10 15 3 0 4-2 6-2s3 2 6 2c5 0 9-6 10-15 1-9-8-15-16-8Z" fill="#e76b56" stroke="#7e302b" strokeWidth="2" />
            <path d="M20 13c0-4 1-7 3-9m-2 5c2-4 6-5 10-4-1 4-6 6-10 4Z" fill="#639b4a" stroke="#365c31" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </li>
      ))}
    </ul>
  )
}

export default function CountingLesson({ language, backTo }) {
  const copy = COUNTING_TEXT[language]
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

  return (
    <section className="counting-lesson" aria-labelledby="counting-title" data-counting-lesson>
      <Link className="counting-back" to={backTo}>{copy.map}</Link>
      <h2 id="counting-title">{copy.title}</h2>
      <p className="counting-step">{copy.step(step + 1)}</p>
      <h3 tabIndex={-1} ref={heading} data-counting-step={step}>
        {copy.stages[step]}
        {practice && <span className="counting-question-number"> · {copy.question(index + 1, questionSet.length)}</span>}
      </h3>

      {step < 2 && (
        <>
          <p>{step === 0 ? copy.discover : copy.understand}</p>
          <Basket count={quantity} copy={copy} />
          <p className="counting-total" role="status">{copy.total(quantity)}</p>
          {step === 1 && (
            <div className="counting-controls">
              <button type="button" aria-disabled={quantity === 0} onClick={() => setQuantity((total) => Math.max(0, total - 1))}>− {copy.remove}</button>
              <button type="button" aria-disabled={quantity === 5} onClick={() => setQuantity((total) => Math.min(5, total + 1))}>+ {copy.add}</button>
            </div>
          )}
          <button className="counting-primary" type="button" onClick={advance}>{copy.continue}</button>
        </>
      )}

      {practice && (
        <>
          <p>{guided ? copy.choose : copy.independent}</p>
          <Basket count={count} copy={copy} />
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
            {guided && <p className="counting-feedback" role="status">{correct ? copy.right(count) : feedback === 'retry' ? copy.tip : ''}</p>}
            {!correct && <button type="submit" className="counting-primary" disabled={choice === null}>{guided ? copy.check : copy.submit}</button>}
          </form>
          {correct && (
            <button ref={nextAction} type="button" className="counting-primary" onClick={advance}>
              {index === questionSet.length - 1 ? copy.continue : copy.next}
            </button>
          )}
        </>
      )}

      {step === 4 && (
        <>
          <p>{copy.guidedResult(guidedResult.correct, guidedResult.total)}</p>
          <p>{copy.independentResult(independentResult.correct, independentResult.total)}</p>
          <ol className="counting-review">
            {independentAnswers.map(({ count: actual, answer }, question) => (
              <li key={question}>{copy.answerReview(question + 1, answer, actual)}</li>
            ))}
          </ol>
          {independentResult.correct < independentResult.total && <p>{copy.reviewTip}</p>}
          <button type="button" className="counting-primary" onClick={restart}>{copy.restart}</button>
        </>
      )}
    </section>
  )
}
