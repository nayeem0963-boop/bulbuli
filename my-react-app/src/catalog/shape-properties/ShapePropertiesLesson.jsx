import { useEffect, useRef, useState } from 'react'
import LessonFrame, { LessonAction } from '../lessons/LessonFrame.jsx'
import { classify, countRightCorners, generateShapeQuestions, GUIDED, SHAPES } from './shapes.js'
import { SHAPE_TEXT } from './shapeText.js'
import '../arrays/arrays.css'
import './shape-lesson.css'

function ShapeDiagram({ shape, angle, copy }) {
  const points = SHAPES[shape]
  return (
    <svg className="shape-lesson-diagram" viewBox="-55 -55 110 110" role="img"
      aria-label={copy.describe(points.length, countRightCorners(points))}>
      <polygon points={points.map((point) => point.join(',')).join(' ')} transform={`rotate(${angle})`} />
    </svg>
  )
}

function Explanation({ shape, copy }) {
  const family = classify(SHAPES[shape])
  return <p><strong>{copy.family[family]}</strong> {copy.reasons[family]}</p>
}

function Workspace({ copy }) {
  const [shape, setShape] = useState('square')
  const [angle, setAngle] = useState(0)
  return (
    <>
      <p>{copy.explore}</p>
      <div className="array-controls">
        <label>{copy.choose}
          <select value={shape} onChange={(event) => { setShape(event.target.value); setAngle(0) }}>
            {Object.keys(SHAPES).map((id) => <option key={id} value={id}>{copy.names[id]}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => setAngle((value) => (value + 45) % 360)}>{copy.turn}</button>
        <button type="button" onClick={() => setAngle(0)}>{copy.reset}</button>
      </div>
      <ShapeDiagram shape={shape} angle={angle} copy={copy} />
      <div role="status">
        <p>{copy.rotation(angle)}</p>
        <Explanation shape={shape} copy={copy} />
      </div>
    </>
  )
}

function Question({ problem, copy, guided, last, onAnswer }) {
  const [answer, setAnswer] = useState('')
  const [first, setFirst] = useState('')
  const [feedback, setFeedback] = useState('')
  const next = useRef(null)
  const solved = feedback === 'correct'
  useEffect(() => { if (solved) next.current?.focus() }, [solved])

  function submit(event) {
    event.preventDefault()
    if (solved || !answer) return
    if (!guided) return onAnswer(problem, answer)
    if (!first) setFirst(answer)
    setFeedback(answer === classify(SHAPES[problem.shape]) ? 'correct' : 'hint')
  }

  return (
    <form id="lesson-form" onSubmit={submit}>
      <p>{copy.prompt}</p>
      <ShapeDiagram {...problem} copy={copy} />
      <fieldset className="array-controls shape-lesson-options" disabled={solved}>
        <legend>{copy.answer}</legend>
        {Object.entries(copy.family).map(([id, label]) => (
          <label key={id}>
            <input type="radio" name="shape-family" checked={answer === id} onChange={() => setAnswer(id)} />
            {label}
          </label>
        ))}
      </fieldset>
      {guided && <div role="status">
        {solved ? <><p>{copy.correct}</p><Explanation shape={problem.shape} copy={copy} /></> : feedback === 'hint' && copy.hint}
      </div>}
      <LessonAction>{solved ? <button ref={next} className="lesson-primary" type="button" onClick={() => onAnswer(problem, first)}>{last ? copy.continue : copy.next}</button> : <button className="lesson-primary" type="submit" form="lesson-form" disabled={!answer}>{guided ? copy.check : copy.submit}</button>}</LessonAction>
    </form>
  )
}

function Review({ answers, title, copy }) {
  const correct = answers.filter(({ problem, answer }) => classify(SHAPES[problem.shape]) === answer).length
  return (
    <section className="array-review">
      <h4>{title}</h4>
      <p>{copy.score(correct, answers.length)}</p>
      <ol>
        {answers.map(({ problem, answer }, index) => (
          <li key={index}>
            <ShapeDiagram {...problem} copy={copy} />
            <p>{copy.response(copy.family[answer], copy.family[classify(SHAPES[problem.shape])])}</p>
            <Explanation shape={problem.shape} copy={copy} />
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function ShapePropertiesLesson({ language, backTo }) {
  const copy = SHAPE_TEXT[language]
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
      if (guided) setQuestions(generateShapeQuestions())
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
    <LessonFrame copy={copy} step={step} backTo={backTo} data-shape-lesson
      actions={flowActions}>
      <h3 ref={heading} tabIndex={-1}>{copy.stages[step]}{practice && ` · ${copy.question(index + 1, deck.length)}`}</h3>
      {step === 0 && <>
        <p>{copy.intro}</p>
        <div className="shape-lesson-examples">
          {['triangle', 'rectangle', 'square', 'slant'].map((shape) => (
            <section key={shape}>
              <h4>{copy.names[shape]}</h4>
              <ShapeDiagram shape={shape} angle={shape === 'square' ? 45 : 0} copy={copy} />
              <Explanation shape={shape} copy={copy} />
            </section>
          ))}
        </div>
        <p>{copy.square}</p>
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
