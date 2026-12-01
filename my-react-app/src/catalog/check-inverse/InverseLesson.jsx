import { useEffect, useRef, useState } from 'react'
import LessonFrame, { LessonAction } from '../lessons/LessonFrame.jsx'
import TensAndOnes from '../lessons/TensAndOnes.jsx'
import { digitsFor } from '../place-value/placeValue.js'
import { correctAnswer, generateInverseQuestions, GUIDED, inverse, result } from './inverse.js'
import { INVERSE_TEXT } from './inverseText.js'
import './inverse.css'

function Equations({ problem, copy }) {
  const { start, change, operation } = problem
  const total = result(problem)
  return (
    <p>
      <strong>{start} {operation} {change} = {total} → {total} {inverse(operation)} {change} = {start}</strong>
      {' '}{copy.explanation}
    </p>
  )
}

function Workspace({ copy }) {
  const [example, setExample] = useState(0)
  const [phase, setPhase] = useState(0)
  const problem = GUIDED[example]
  const total = phase === 1 ? result(problem) : problem.start
  return (
    <>
      <p>{copy.workspace}</p>
      <div className="exchange-workspace">
        <div className="exchange-workspace-total" role="status">
          <p>{copy.total} <strong>{total}</strong></p>
          {phase === 1 && <p>{problem.start} {problem.operation} {problem.change} = {total}</p>}
          {phase === 2 && <Equations problem={problem} copy={copy} />}
        </div>
        <div className="exchange-workspace-model"><TensAndOnes value={digitsFor(total)} copy={copy} /></div>
        <div className="exchange-workspace-controls">
          <label className="exchange-select">{copy.choose}
            <select value={example} onChange={(event) => { setExample(Number(event.target.value)); setPhase(0) }}>
              <option value="0">{copy.join}</option>
              <option value="1">{copy.take}</option>
            </select>
          </label>
          <p>{copy.story(problem)}</p>
          <div className="exchange-actions">
            <button type="button" disabled={phase !== 0} onClick={() => setPhase(1)}>{copy.perform}</button>
            <button type="button" disabled={phase !== 1} onClick={() => setPhase(2)}>{copy.undo}</button>
            <button type="button" onClick={() => setPhase(0)}>{copy.reset}</button>
          </div>
        </div>
      </div>
    </>
  )
}

function OperationChoices({ field, label, value, change, copy }) {
  return (
    <fieldset className="exchange-choices">
      <legend>{label}</legend>
      {['+', '−'].map((symbol) => (
        <label key={symbol}>
          <input type="radio" name={field} aria-label={symbol === '+' ? copy.add : copy.subtract} checked={value === symbol} onChange={() => change(field, symbol)} />
          <span>{symbol}</span>
        </label>
      ))}
    </fieldset>
  )
}

function Practice({ problem, copy, guided, last, complete }) {
  const [answer, setAnswer] = useState({ operation: '', total: '', check: '' })
  const [first, setFirst] = useState(null)
  const [feedback, setFeedback] = useState('')
  const next = useRef(null)
  const solved = feedback === 'correct'
  useEffect(() => { if (solved) next.current?.focus() }, [solved])

  function change(field, value) {
    setAnswer((previous) => ({ ...previous, [field]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (solved) return
    const response = { ...answer, total: Number(answer.total) }
    if (!guided) return complete(problem, response)
    if (!first) setFirst(response)
    if (correctAnswer(problem, response)) setFeedback('correct')
    else if (response.operation !== problem.operation) setFeedback(copy.hintOperation)
    else if (response.total !== result(problem)) setFeedback(copy.hintTotal)
    else setFeedback(copy.hintCheck)
  }

  return (
    <form id="lesson-form" className="exchange-form" onSubmit={submit}>
      <p>{copy.story(problem)}</p>
      {guided && <TensAndOnes value={digitsFor(problem.start)} copy={copy} />}
      <div className="inverse-fields" inert={solved}>
        <OperationChoices field="operation" label={copy.operation} value={answer.operation} change={change} copy={copy} />
        <label className="exchange-select">{copy.answer}
          <input type="number" min="0" max="99" inputMode="numeric" required value={answer.total}
            onChange={(event) => change('total', event.target.value)} />
        </label>
        <OperationChoices field="check" label={copy.checkWith} value={answer.check} change={change} copy={copy} />
      </div>
      {guided && <div role="status">{solved ? <><p>{copy.correct}</p><Equations problem={problem} copy={copy} /></> : feedback}</div>}
      <LessonAction>{solved ? <button type="button" ref={next} className="lesson-primary" onClick={() => complete(problem, first)}>{last ? copy.continue : copy.next}</button> : <button type="submit" form="lesson-form" className="lesson-primary" disabled={!answer.operation || !answer.check || answer.total === ''}>{guided ? copy.check : copy.submit}</button>}</LessonAction>
    </form>
  )
}

function Review({ answers, title, copy }) {
  const correct = answers.filter(({ problem, response }) => correctAnswer(problem, response)).length
  return (
    <section className="exchange-review">
      <h4>{title}</h4>
      <p>{copy.accuracy(correct, answers.length)}</p>
      <ol>
        {answers.map(({ problem, response }) => (
          <li key={problem.start}>
            <p>{copy.story(problem)}</p>
            <p>{copy.response(response.operation, response.total, response.check)}</p>
            <Equations problem={problem} copy={copy} />
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function InverseLesson({ language, backTo }) {
  const copy = INVERSE_TEXT[language]
  const [step, setStep] = useState(0)
  const [guidedAnswers, setGuidedAnswers] = useState([])
  const [independentAnswers, setIndependentAnswers] = useState([])
  const [questions, setQuestions] = useState([])
  const guided = step === 2
  const practice = guided || step === 3
  const deck = guided ? GUIDED : questions
  const index = guided ? guidedAnswers.length : independentAnswers.length
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus() }, [step, index])

  function complete(problem, response) {
    const record = guided ? setGuidedAnswers : setIndependentAnswers
    record((answers) => [...answers, { problem, response }])
    if (index + 1 === deck.length) {
      if (guided) setQuestions(generateInverseQuestions())
      setStep(step + 1)
    }
  }

  function restart() {
    setStep(0)
    setGuidedAnswers([])
    setIndependentAnswers([])
    setQuestions([])
  }

  const flowActions = step < 2 ? (
    <button type="button" className="lesson-primary" onClick={() => setStep(step + 1)}>{copy.continue}</button>
  ) : step === 4 ? (
    <button type="button" className="lesson-primary" onClick={restart}>{copy.restart}</button>
  ) : null

  return (
    <LessonFrame copy={copy} step={step} backTo={backTo} data-inverse-lesson
      actions={flowActions}>
      <h3 ref={heading} tabIndex={-1}>{copy.stages[step]}{practice && ` · ${copy.question(index + 1, deck.length)}`}</h3>
      {step === 0 && <><p>{copy.intro}</p><TensAndOnes value={digitsFor(27)} copy={copy} /><Equations problem={GUIDED[0]} copy={copy} /></>}
      {step === 1 && <Workspace copy={copy} />}
      {step === 3 && <p>{copy.independent}</p>}
      {practice && <Practice key={`${step}-${index}-${language}`} problem={deck[index]} copy={copy} guided={guided} last={index + 1 === deck.length} complete={complete} />}
      {step === 4 && (
        <>
          <Review answers={guidedAnswers} title={copy.stages[2]} copy={copy} />
          <Review answers={independentAnswers} title={copy.stages[3]} copy={copy} />
        </>
      )}
    </LessonFrame>
  )
}
