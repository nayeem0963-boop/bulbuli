import { useEffect, useRef, useState } from 'react'
import LessonFrame, { LessonAction } from '../lessons/LessonFrame.jsx'
import { correctDivision, divide, divisionRound, generateDivision, GUIDED } from './division.js'
import { DIVISION_TEXT } from './divisionText.js'
import '../arrays/arrays.css'
import './division.css'

function Counters({ count }) {
  return Array.from({ length: count }, (_, index) => <span className="division-counter" key={index} />)
}

function Groups({ counts, copy }) {
  return (
    <div className="division-groups" role="img" aria-label={copy.model(counts)}>
      {counts.map((count, index) => (
        <div className="division-group" key={index} aria-hidden="true"><Counters count={count} /></div>
      ))}
    </div>
  )
}

function Worked({ problem, copy }) {
  const { quotient, remainder } = divide(problem)
  return (
    <div>
      <p><strong>{problem.total} ÷ {problem.divisor}</strong> · {copy.worked(quotient, copy.quotient[problem.kind], remainder)}</p>
      <p><strong>{problem.divisor} × {quotient} + {remainder} = {problem.total}</strong></p>
    </div>
  )
}

const KINDS = ['share', 'group']
const TOTAL = 14
const DIVISOR = 4

function Workspace({ copy }) {
  const [kind, setKind] = useState('share')
  const [rounds, setRounds] = useState(0)
  const problem = { kind, total: TOTAL, divisor: DIVISOR }
  const { counts, left, done } = divisionRound(problem, rounds)

  return (
    <>
      <p>{copy.workspace}</p>
      <div className="array-controls">
        <label>{copy.modes}
          <select value={kind} onChange={(event) => { setKind(event.target.value); setRounds(0) }}>
            {KINDS.map((mode) => <option value={mode} key={mode}>{copy[mode]}</option>)}
          </select>
        </label>
        <button type="button" aria-disabled={done} onClick={() => { if (!done) setRounds(rounds + 1) }}>{copy.round}</button>
        <button type="button" onClick={() => setRounds(0)}>{copy.reset}</button>
      </div>
      <Groups counts={counts} copy={copy} />
      <div className="division-pool" aria-hidden="true"><Counters count={left} /></div>
      <div role="status">
        <p>{done ? left ? copy.leftover(left) : copy.allPlaced : copy.unplaced(left)}</p>
        <p>{copy.model(counts)}</p>
        {done && <Worked problem={problem} copy={copy} />}
      </div>
    </>
  )
}

const FIELDS = ['quotient', 'remainder']

function Question({ problem, copy, guided, last, onAnswer }) {
  const [values, setValues] = useState({ quotient: '', remainder: '' })
  const [first, setFirst] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const next = useRef(null)
  const solved = feedback === 'correct'
  useEffect(() => { if (solved) next.current?.focus() }, [solved])

  function submit(event) {
    event.preventDefault()
    if (solved) return
    const answer = { quotient: Number(values.quotient), remainder: Number(values.remainder) }
    if (!guided) return onAnswer(problem, answer)
    if (!first) setFirst(answer)
    if (correctDivision(problem, answer)) setFeedback('correct')
    else setFeedback(answer.quotient === divide(problem).quotient ? 'hintRemainder' : 'hintQuotient')
  }

  return (
    <form id="lesson-form" onSubmit={submit}>
      <p>{copy.prompt[problem.kind](problem)}</p>
      {guided && <div className="division-pool" aria-hidden="true"><Counters count={problem.total} /></div>}
      <fieldset className="array-controls" disabled={solved}>
        {FIELDS.map((field) => (
          <label key={field}>{field === 'quotient' ? copy.quotient[problem.kind] : copy.remainder}
            <input type="number" value={values[field]} min="0" max={problem.total} inputMode="numeric" required onChange={(event) => {
              const value = event.target.value
              setValues((previous) => ({ ...previous, [field]: value }))
            }} />
          </label>
        ))}
      </fieldset>
      {guided && <div role="status">
        {solved ? <><p>{copy.correct}</p><Worked problem={problem} copy={copy} /></>
          : feedback === 'hintQuotient' ? copy.hintQuotient[problem.kind] : copy[feedback]}
      </div>}
      <LessonAction>{solved ? <button ref={next} className="lesson-primary" type="button" onClick={() => onAnswer(problem, first)}>{last ? copy.continue : copy.next}</button> : <button className="lesson-primary" type="submit" form="lesson-form">{guided ? copy.check : copy.submit}</button>}</LessonAction>
    </form>
  )
}

function Review({ answers, title, copy }) {
  return (
    <section className="array-review">
      <h4>{title}</h4>
      <p>{copy.score(answers.filter(({ problem, answer }) => correctDivision(problem, answer)).length, answers.length)}</p>
      <ol>
        {answers.map(({ problem, answer }, index) => (
          <li key={index}>
            <p>{copy.prompt[problem.kind](problem)}</p>
            <p>{copy.response(answer)}</p>
            <Worked problem={problem} copy={copy} />
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function DivisionLesson({ language, backTo }) {
  const copy = DIVISION_TEXT[language]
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

  function record(problem, answer) {
    const setAnswers = guided ? setGuidedAnswers : setIndependentAnswers
    setAnswers((answers) => [...answers, { problem, answer }])
    if (index + 1 === deck.length) {
      if (guided) setQuestions(generateDivision())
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
    <button className="lesson-primary" type="button" onClick={() => setStep(step + 1)}>{copy.continue}</button>
  ) : step === 4 ? (
    <button className="lesson-primary" type="button" onClick={restart}>{copy.restart}</button>
  ) : null

  return (
    <LessonFrame copy={copy} step={step} backTo={backTo} data-division-lesson
      actions={flowActions}>
      <h3 ref={heading} tabIndex={-1}>{copy.stages[step]}{practice && ` · ${copy.question(index + 1, deck.length)}`}</h3>
      {step === 0 && <>
        <p>{copy.intro}</p>
        {KINDS.map((kind) => {
          const problem = { kind, total: 12, divisor: 4 }
          return <section key={kind}>
            <h4>{copy[kind]}</h4>
            <p>{copy.prompt[kind](problem)}</p>
            <Groups counts={kind === 'share' ? [3, 3, 3, 3] : [4, 4, 4]} copy={copy} />
            <Worked problem={problem} copy={copy} />
          </section>
        })}
      </>}
      {step === 1 && <Workspace copy={copy} />}
      {step === 3 && <p>{copy.independent}</p>}
      {practice && <Question key={`${step}-${index}`} problem={deck[index]} copy={copy} guided={guided} last={index + 1 === deck.length} onAnswer={record} />}
      {step === 4 && <>
        <Review answers={guidedAnswers} title={copy.stages[2]} copy={copy} />
        <Review answers={independentAnswers} title={copy.stages[3]} copy={copy} />
      </>}
    </LessonFrame>
  )
}
