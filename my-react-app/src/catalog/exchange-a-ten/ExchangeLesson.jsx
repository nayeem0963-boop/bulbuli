import { useEffect, useRef, useState } from 'react'
import LessonFrame from '../lessons/LessonFrame.jsx'
import { BaseTenBlock } from '../lessons/BaseTenBlock.jsx'
import { digitsFor, totalValue } from '../place-value/placeValue.js'
import { EXAMPLES, GUIDED, tradeTen, removeOnes, expectedAnswer, createQuestions, answerOptions, isCorrect, summarize } from './exchange.js'
import { EXCHANGE_TEXT } from './exchangeText.js'
import './exchange-a-ten.css'

function Blocks({ value, copy }) {
  const [, tens, ones] = value
  return (
    <div className="exchange-blocks" role="img" aria-label={copy.blocks(tens, ones, totalValue(value))}>
      {[[10, tens, copy.tens], [1, ones, copy.ones]].map(([denomination, count, label]) => (
        <div key={denomination} aria-hidden="true">
          <strong>{label} · {count}</strong>
          <div className={`exchange-tiles is-${denomination}`}>
            {Array.from({ length: count }, (_, index) => <BaseTenBlock key={index} place={denomination} />)}
          </div>
        </div>
      ))}
    </div>
  )
}

function Workspace({ copy }) {
  const [example, setExample] = useState(0)
  const [phase, setPhase] = useState(0)
  const { start, remove } = EXAMPLES[example]
  const original = digitsFor(start)
  const traded = tradeTen(original)
  const active = phase === 0 ? original : phase === 1 ? traded : removeOnes(traded, remove)
  return (
    <>
      <p>{copy.workspace}</p>
      <div className="exchange-workspace">
        <div className="exchange-workspace-total" role="status">
          <p>{copy.totalLabel} <strong data-exchange-total>{totalValue(active)}</strong></p>
          {phase === 1 && <p>{copy.traded}</p>}
          {phase === 2 && <p>{copy.removed(remove)} <strong>{start} − {remove} = {totalValue(active)}</strong></p>}
          <span className="exchange-sr-only">{copy.blocks(active[1], active[2], totalValue(active))}</span>
        </div>
        <div className="exchange-workspace-model">
          <Blocks value={active} copy={copy} />
        </div>
        <div className="exchange-workspace-controls">
          <label className="exchange-select">{copy.chooseProblem}
            <select value={example} onChange={(event) => { setExample(Number(event.target.value)); setPhase(0) }}>
              {EXAMPLES.map(({ start, remove }, index) => <option key={start} value={index}>{start} − {remove}</option>)}
            </select>
          </label>
          <div className="exchange-actions">
            <button type="button" aria-disabled={phase !== 0} onClick={() => { if (phase === 0) setPhase(1) }}>{copy.trade}</button>
            <button type="button" aria-disabled={phase !== 1} onClick={() => { if (phase === 1) setPhase(2) }}>{copy.remove(remove)}</button>
            <button type="button" onClick={() => setPhase(0)}>{copy.restart}</button>
          </div>
        </div>
      </div>
    </>
  )
}

function explain(question, copy) {
  const [, tens, ones] = digitsFor(question.start)
  const traded = ones + 10
  return question.kind === 'ones'
    ? copy.explainTrade(tens, ones, question.start, traded)
    : copy.explainDifference(traded, question.remove, traded - question.remove, expectedAnswer(question))
}

function Review({ answers, title, copy, guided }) {
  const score = summarize(answers)
  return (
    <section className="exchange-review">
      <h4>{title}</h4>
      <p>{copy.first(score.first, score.total)} {guided && copy.final(score.final, score.total)}</p>
      <ol>
        {answers.map(({ question, first, answer }, index) => (
          <li key={index}>
            <p>{copy.prompt[question.kind](question.start, question.remove)}</p>
            <p>{copy.response(first, answer, expectedAnswer(question))}</p>
            <p>{explain(question, copy)}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function ExchangeLesson({ language, backTo }) {
  const copy = EXCHANGE_TEXT[language]
  const [step, setStep] = useState(0)
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState(null)
  const [first, setFirst] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [guidedAnswers, setGuidedAnswers] = useState([])
  const [independentAnswers, setIndependentAnswers] = useState([])
  const [questions, setQuestions] = useState([])
  const heading = useRef(null)
  const next = useRef(null)

  const guided = step === 2
  const practice = guided || step === 3
  const deck = guided ? GUIDED : questions
  const question = deck[index]
  const locked = feedback === 'correct'
  const example = digitsFor(32)
  const traded = tradeTen(example)

  useEffect(() => { heading.current?.focus() }, [step, index])
  useEffect(() => { if (locked) next.current?.focus() }, [locked])

  function clearResponse() {
    setAnswer(null)
    setFirst(null)
    setFeedback(null)
  }

  function advance() {
    clearResponse()
    if (practice && index + 1 < deck.length) setIndex(index + 1)
    else {
      if (guided) setQuestions(createQuestions())
      setIndex(0)
      setStep(step + 1)
    }
  }

  function submit(event) {
    event.preventDefault()
    if (answer === null || locked) return
    if (!guided) {
      setIndependentAnswers((previous) => [...previous, { question, first: answer, answer }])
      advance()
      return
    }
    const initial = first ?? answer
    setFirst(initial)
    const correct = isCorrect(question, answer)
    if (correct) setGuidedAnswers((previous) => [...previous, { question, first: initial, answer }])
    setFeedback(correct ? 'correct' : 'hint')
  }

  function restart() {
    clearResponse()
    setStep(0)
    setIndex(0)
    setGuidedAnswers([])
    setIndependentAnswers([])
    setQuestions([])
  }

  return (
    <LessonFrame copy={copy} step={step} backTo={backTo} className="exchange-lesson" data-exchange-lesson>
      <h3 ref={heading} tabIndex={-1} data-exchange-step={step}>
        {copy.stages[step]}{practice && <span> · {copy.question(index + 1, deck.length)}</span>}
      </h3>
      {step === 0 && (
        <>
          <p>{copy.intro}</p>
          <div className="exchange-examples">
            <section><h4>{copy.before}</h4><Blocks value={example} copy={copy} /></section>
            <section><h4>{copy.trade}</h4><Blocks value={traded} copy={copy} /></section>
            <section><h4>{copy.after}</h4><Blocks value={removeOnes(traded, 7)} copy={copy} /></section>
          </div>
          <p>{copy.example}</p>
          <strong className="exchange-equation">32 − 7 = 25</strong>
        </>
      )}
      {step === 1 && <Workspace copy={copy} />}
      {step < 2 && <button type="button" className="lesson-primary" onClick={advance}>{copy.continue}</button>}
      {practice && (
        <form className="exchange-form" onSubmit={submit}>
          {!guided && <p>{copy.independent}</p>}
          <p>{copy.prompt[question.kind](question.start, question.remove)}</p>
          {guided && <Blocks value={digitsFor(question.start)} copy={copy} />}
          <fieldset className="exchange-choices" disabled={locked}>
            <legend>{copy.answer}</legend>
            {answerOptions(question).map((option) => (
              <label key={option}>
                <input type="radio" name="exchange-answer" checked={answer === option} onChange={() => setAnswer(option)} />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          {guided && <p role="status">{locked ? `${copy.correct} ${explain(question, copy)}` : feedback === 'hint' ? copy.hint[question.kind] : ''}</p>}
          {locked
            ? <button type="button" ref={next} className="lesson-primary" onClick={advance}>{index + 1 === deck.length ? copy.continue : copy.next}</button>
            : <button type="submit" className="lesson-primary" disabled={answer === null}>{guided ? copy.check : copy.submit}</button>}
        </form>
      )}
      {step === 4 && (
        <>
          <Review answers={guidedAnswers} title={copy.guidedReview} copy={copy} guided />
          <Review answers={independentAnswers} title={copy.independentReview} copy={copy} />
          <button type="button" className="lesson-primary" onClick={restart}>{copy.restart}</button>
        </>
      )}
    </LessonFrame>
  )
}
