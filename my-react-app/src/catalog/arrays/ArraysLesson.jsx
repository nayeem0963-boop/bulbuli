import { useEffect, useRef, useState } from 'react'
import LessonFrame, { LessonAction } from '../lessons/LessonFrame.jsx'
import { arrayTotal, correctArray, EXAMPLE, generateArrays, GUIDED, repeatedAddition } from './arrays.js'
import { ARRAY_TEXT } from './arraysText.js'
import './arrays.css'

function ArrayModel({ problem, copy }) {
  return (
    <div className="lesson-array" style={{ '--array-columns': problem.perRow }} role="img" aria-label={copy.model(problem)}>
      {Array.from({ length: arrayTotal(problem) }, (_, index) => <span key={index} aria-hidden="true" />)}
    </div>
  )
}

function Equation({ problem }) {
  return <p><strong>{repeatedAddition(problem)} = {problem.rows} × {problem.perRow} = {arrayTotal(problem)}</strong></p>
}

function Workspace({ copy }) {
  const [model, setModel] = useState(EXAMPLE)
  return (
    <>
      <p>{copy.explore}</p>
      <div className="array-controls">
        {['rows', 'perRow'].map((key) => (
          <label key={key}>{copy[key]}
            <select value={model[key]} onChange={(event) => setModel({ ...model, [key]: Number(event.target.value) })}>
              {[1, 2, 3, 4, 5].map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
        ))}
        <button type="button" onClick={() => setModel({ rows: model.perRow, perRow: model.rows })}>{copy.swap}</button>
      </div>
      <ArrayModel problem={model} copy={copy} />
      <div role="status"><Equation problem={model} /></div>
    </>
  )
}

const FIELDS = ['rows', 'perRow', 'total']

function Question({ problem, copy, guided, last, onAnswer }) {
  const [values, setValues] = useState({ rows: '', perRow: '', total: '' })
  const [first, setFirst] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const next = useRef(null)
  const solved = feedback === 'correct'
  useEffect(() => { if (solved) next.current?.focus() }, [solved])

  function submit(event) {
    event.preventDefault()
    if (solved) return
    const answer = { rows: Number(values.rows), perRow: Number(values.perRow), total: Number(values.total) }
    if (!guided) return onAnswer(problem, answer)
    if (!first) setFirst(answer)
    if (correctArray(problem, answer)) setFeedback('correct')
    else if (problem.rows !== answer.rows) setFeedback('hintRows')
    else if (problem.perRow !== answer.perRow) setFeedback('hintPerRow')
    else setFeedback('hintTotal')
  }

  return (
    <form id="lesson-form" onSubmit={submit}>
      <p>{copy.prompt}</p>
      <ArrayModel problem={problem} copy={copy} />
      <fieldset className="array-controls" disabled={solved}>
        {FIELDS.map((field) => (
          <label key={field}>{copy[field]}
            <input type="number" value={values[field]} min="1" max={field === 'total' ? 25 : 5}
              inputMode="numeric" required onChange={(event) => {
                const value = event.target.value
                setValues((previous) => ({ ...previous, [field]: value }))
              }} />
          </label>
        ))}
      </fieldset>
      {guided && <div role="status">{solved ? <><p>{copy.correct}</p><Equation problem={problem} /></> : copy[feedback]}</div>}
      <LessonAction>{solved ? <button ref={next} className="lesson-primary" type="button" onClick={() => onAnswer(problem, first)}>{last ? copy.continue : copy.next}</button> : <button className="lesson-primary" type="submit" form="lesson-form">{guided ? copy.check : copy.submit}</button>}</LessonAction>
    </form>
  )
}

function Review({ answers, title, copy }) {
  return (
    <section className="array-review">
      <h4>{title}</h4>
      <p>{copy.score(answers.filter(({ problem, answer }) => correctArray(problem, answer)).length, answers.length)}</p>
      <ol>
        {answers.map(({ problem, answer }, index) => (
          <li key={index}><p>{copy.response(answer)}</p><Equation problem={problem} /></li>
        ))}
      </ol>
    </section>
  )
}

export default function ArraysLesson({ language, backTo }) {
  const copy = ARRAY_TEXT[language]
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
      if (guided) setQuestions(generateArrays())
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
    <LessonFrame copy={copy} step={step} backTo={backTo} data-arrays-lesson
      actions={flowActions}>
      <h3 ref={heading} tabIndex={-1}>{copy.stages[step]}{practice && ` · ${copy.question(index + 1, deck.length)}`}</h3>
      {step === 0 && <><p>{copy.intro}</p><ArrayModel problem={EXAMPLE} copy={copy} /><Equation problem={EXAMPLE} /></>}
      {step === 1 && <Workspace copy={copy} />}
      {step === 3 && <p>{copy.independent}</p>}
      {practice && <Question key={`${step}-${index}`} problem={deck[index]} copy={copy} guided={guided} last={index + 1 === deck.length} onAnswer={record} />}
      {step === 4 && (
        <>
          <Review answers={guidedAnswers} title={copy.stages[2]} copy={copy} />
          <Review answers={independentAnswers} title={copy.stages[3]} copy={copy} />
        </>
      )}
    </LessonFrame>
  )
}
