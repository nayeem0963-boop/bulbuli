import { useEffect, useRef, useState } from 'react'
import LessonFrame from '../lessons/LessonFrame.jsx'
import TensAndOnes from '../lessons/TensAndOnes.jsx'
import { digitsFor, totalValue } from '../place-value/placeValue.js'
import { EXAMPLES, GUIDED, exchangeModel, tradeTen, removeOnes, expectedAnswer, createQuestions, answerOptions, isCorrect, summarize } from './exchange.js'
import { REGROUP_TEXT } from '../lessons/regroupText.js'
import { EXCHANGE_TEXT } from './exchangeText.js'

function Workspace({ copy }) {
  const [example, setExample] = useState(0)
  const [phase, setPhase] = useState(0)
  const { start, remove } = EXAMPLES[example]
  const { original, hundredsTrade, tensTrade, result } = exchangeModel({ start, remove })
  const stages = hundredsTrade ? [original, hundredsTrade, tensTrade, result] : [original, tensTrade, result]
  const active = stages[phase]
  const beforeRemove = stages.length - 2
  const total = totalValue(active)
  return (
    <>
      <p>{copy.workspace}</p>
      <div className="exchange-workspace exchange-workspace-pilot">
        <div className="exchange-workspace-model">
          <TensAndOnes value={active} copy={copy} showHundreds={Boolean(hundredsTrade)} />
        </div>
        <div className="exchange-workspace-total" role="status">
          <p>{copy.totalLabel} <strong data-exchange-total>{total}</strong></p>
          {hundredsTrade && phase === 1 && <p>{copy.tradedHundred}</p>}
          {phase === beforeRemove && <p>{copy.traded}</p>}
          {phase === beforeRemove + 1 && <p>{copy.removed(remove)} <strong>{start} − {remove} = {total}</strong></p>}
          <span className="exchange-sr-only">{hundredsTrade ? copy.allBlocks(active, total) : copy.blocks(active[1], active[2], total)}</span>
        </div>
        <div className="exchange-workspace-controls">
          <label className="exchange-select">{copy.chooseProblem}
            <select value={example} onChange={(event) => { setExample(Number(event.target.value)); setPhase(0) }}>
              {EXAMPLES.map(({ start, remove }, index) => <option key={start} value={index}>{start} − {remove}</option>)}
            </select>
          </label>
          <div className="exchange-actions">
            {hundredsTrade && <button type="button" aria-disabled={phase !== 0} onClick={() => { if (phase === 0) setPhase(1) }}>{copy.tradeHundred}</button>}
            <button type="button" aria-disabled={phase !== beforeRemove - 1} onClick={() => { if (phase === beforeRemove - 1) setPhase(beforeRemove) }}>{copy.trade}</button>
            <button type="button" aria-disabled={phase !== beforeRemove} onClick={() => { if (phase === beforeRemove) setPhase(beforeRemove + 1) }}>{copy.remove(remove)}</button>
            <button type="button" onClick={() => setPhase(0)}>{copy.restart}</button>
          </div>
        </div>
      </div>
    </>
  )
}

function questionPrompt(question, copy) {
  const { start, remove, kind } = question
  if (kind === 'hundreds') return copy.subtractPrompt(start, remove)
  if (kind === 'inverse') return copy.checkPrompt(`${start - remove} + ${remove} = ?`)
  return copy.prompt[kind](start, remove)
}

function explain(question, copy) {
  const { start, remove } = question
  if (start >= 100) return copy.subtractWorked(start, remove, start - remove)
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
      <details className="lesson-review-details">
        <summary>{title}</summary>
        <ol>
        {answers.map(({ question, first, answer }, index) => (
          <li key={index}>
            <p>{questionPrompt(question, copy)}</p>
            <p>{copy.response(first, answer, expectedAnswer(question))}</p>
            <p>{explain(question, copy)}</p>
          </li>
        ))}
        </ol>
      </details>
    </section>
  )
}

export default function ExchangeLesson({ language, backTo }) {
  const copy = { ...EXCHANGE_TEXT[language], ...REGROUP_TEXT[language] }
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

  const flowActions = step < 2 ? (
    <button type="button" className="lesson-primary" onClick={advance}>{copy.continue}</button>
  ) : practice ? (
    locked ? <button type="button" ref={next} className="lesson-primary" onClick={advance}>{index + 1 === deck.length ? copy.continue : copy.next}</button> : <button type="submit" form="lesson-form" className="lesson-primary" disabled={answer === null}>{guided ? copy.check : copy.submit}</button>
  ) : step === 4 ? (
    <button type="button" className="lesson-primary" onClick={restart}>{copy.restart}</button>
  ) : null

  return (
    <LessonFrame copy={copy} step={step} backTo={backTo} className="exchange-lesson" data-exchange-lesson
      actions={flowActions}>
      <h3 ref={heading} tabIndex={-1} data-exchange-step={step}>
        {copy.stages[step]}{practice && <span> · {copy.question(index + 1, deck.length)}</span>}
      </h3>
      {step === 0 && (
        <>
          <p>{copy.intro}</p>
          <div className="exchange-examples">
            <section><h4>{copy.before}</h4><TensAndOnes value={example} copy={copy} /></section>
            <section><h4>{copy.trade}</h4><TensAndOnes value={traded} copy={copy} /></section>
            <section><h4>{copy.after}</h4><TensAndOnes value={removeOnes(traded, 7)} copy={copy} /></section>
          </div>
          <p>{copy.example}</p>
          <strong className="exchange-equation">32 − 7 = 25</strong>
          <p>{copy.subtractWorked(302, 7, 295)}</p>
        </>
      )}
      {step === 1 && <Workspace copy={copy} />}
      {practice && (
        <form id="lesson-form" className="exchange-form" onSubmit={submit}>
          {!guided && <p>{copy.independent}</p>}
          <p>{questionPrompt(question, copy)}</p>
          {guided && <TensAndOnes value={digitsFor(question.start)} copy={copy} showHundreds={question.start >= 100} />}
          <fieldset className="exchange-choices" disabled={locked}>
            <legend>{copy.answer}</legend>
            {answerOptions(question).map((option) => (
              <label key={option}>
                <input type="radio" name="exchange-answer" checked={answer === option} onChange={() => setAnswer(option)} />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          {guided && <p role="status">{locked ? `${copy.correct} ${explain(question, copy)}` : feedback === 'hint' ? (question.kind === 'hundreds' ? copy.subtractHint : copy.hint[question.kind]) : ''}</p>}
        </form>
      )}
      {step === 4 && (
        <>
          <Review answers={guidedAnswers} title={copy.guidedReview} copy={copy} guided />
          <Review answers={independentAnswers} title={copy.independentReview} copy={copy} />
        </>
      )}
    </LessonFrame>
  )
}
