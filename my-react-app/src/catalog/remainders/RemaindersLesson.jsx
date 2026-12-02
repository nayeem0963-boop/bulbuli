import { useEffect, useRef, useState } from 'react'
import LessonFrame, { LessonAction } from '../lessons/LessonFrame.jsx'
import { divide } from '../division/division.js'
import { EXAMPLES, generateRemainders, GUIDED, storyAnswer } from './remainders.js'
import { REMAINDERS_TEXT } from './remaindersText.js'
import '../arrays/arrays.css'
import './remainders.css'

function PencilMarks({ count }) {
  return Array.from({ length: count }, (_, index) => <span key={index} className="remainder-pencil" />)
}

function Model({ problem, copy }) {
  const { quotient, remainder } = divide(problem)
  const packed = problem.kind === 'all'
  return (
    <div className="remainder-model" role="img" aria-label={copy.model(quotient, problem.divisor, remainder, packed)}>
      <div aria-hidden="true">
        <strong>{copy.fullLabel}</strong>
        <div className="remainder-boxes">
          {Array.from({ length: quotient }, (_, index) => (
            <div className="remainder-box" key={index}><PencilMarks count={problem.divisor} /></div>
          ))}
        </div>
      </div>
      {remainder > 0 && <div aria-hidden="true">
        <strong>{packed ? copy.extraLabel : copy.looseLabel}</strong>
        <div className={packed ? 'remainder-box' : 'remainder-loose'}><PencilMarks count={remainder} /></div>
      </div>}
    </div>
  )
}

function Worked({ problem, copy }) {
  const { quotient, remainder } = divide(problem)
  return (
    <>
      <p><strong>{problem.divisor} × {quotient} + {remainder} = {problem.total}</strong></p>
      <p>{remainder ? copy.reason[problem.kind](remainder) : copy.reason.exact}</p>
      <p><strong>{copy.answer} · {storyAnswer(problem)}</strong></p>
    </>
  )
}

function Example({ problem, copy }) {
  return (
    <section className="remainder-example">
      <h4>{copy[problem.kind]}</h4>
      <p>{copy.prompt[problem.kind](problem)}</p>
      <Model problem={problem} copy={copy} />
      <Worked problem={problem} copy={copy} />
    </section>
  )
}

function Workspace({ copy }) {
  const [example, setExample] = useState(0)
  return (
    <>
      <p>{copy.explore}</p>
      <div className="array-controls">
        <label>{copy.choice}
          <select value={example} onChange={(event) => setExample(Number(event.target.value))}>
            {EXAMPLES.map(({ kind }, index) => <option key={kind} value={index}>{copy[kind]}</option>)}
          </select>
        </label>
      </div>
      <div aria-live="polite"><Example problem={EXAMPLES[example]} copy={copy} /></div>
    </>
  )
}

function Question({ problem, copy, guided, last, onAnswer }) {
  const [value, setValue] = useState('')
  const [first, setFirst] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const next = useRef(null)
  const solved = feedback === 'correct'
  useEffect(() => { if (solved) next.current?.focus() }, [solved])

  function submit(event) {
    event.preventDefault()
    if (solved) return
    const answer = Number(value)
    if (!guided) return onAnswer(problem, answer)
    if (first === null) setFirst(answer)
    setFeedback(answer === storyAnswer(problem) ? 'correct' : 'hint')
  }

  const { quotient, remainder } = divide(problem)
  return (
    <form id="lesson-form" onSubmit={submit}>
      <p>{copy.prompt[problem.kind](problem)}</p>
      {guided && <p><strong>{problem.divisor} × {quotient} + {remainder} = {problem.total}</strong></p>}
      <fieldset className="array-controls" disabled={solved}>
        <label>{copy.answer}
          <input type="number" value={value} min="0" max={problem.total} inputMode="numeric" required
            onChange={(event) => setValue(event.target.value)} />
        </label>
      </fieldset>
      {guided && <div role="status">
        {solved ? <><p>{copy.correct}</p><Model problem={problem} copy={copy} /><Worked problem={problem} copy={copy} /></>
          : feedback === 'hint' && copy.hint[remainder ? problem.kind : 'exact']}
      </div>}
      <LessonAction>{solved ? <button ref={next} className="lesson-primary" type="button" onClick={() => onAnswer(problem, first)}>{last ? copy.continue : copy.next}</button> : <button className="lesson-primary" type="submit" form="lesson-form">{guided ? copy.check : copy.submit}</button>}</LessonAction>
    </form>
  )
}

function Review({ answers, title, copy }) {
  return (
    <section className="array-review">
      <h4>{title}</h4>
      <p>{copy.score(answers.filter(({ problem, answer }) => storyAnswer(problem) === answer).length, answers.length)}</p>
      <ol>
        {answers.map(({ problem, answer }, index) => (
          <li key={index}>
            <p>{copy.prompt[problem.kind](problem)}</p>
            <p>{copy.response(answer, storyAnswer(problem))}</p>
            <Worked problem={problem} copy={copy} />
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function RemaindersLesson({ language, backTo }) {
  const copy = REMAINDERS_TEXT[language]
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
      if (guided) setQuestions(generateRemainders())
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
    <LessonFrame copy={copy} step={step} backTo={backTo} data-remainders-lesson
      actions={flowActions}>
      <h3 ref={heading} tabIndex={-1}>{copy.stages[step]}{practice && ` · ${copy.question(index + 1, deck.length)}`}</h3>
      {step === 0 && <>
        <p>{copy.intro}</p>
        {EXAMPLES.map((problem) => <Example key={problem.kind} problem={problem} copy={copy} />)}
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
