import { useEffect, useRef, useState } from 'react'
import LessonFrame from './LessonFrame.jsx'
import '../arrays/arrays.css'
import '../geometry/geometry.css'

function Question({ lesson, problem, copy, guided, last, record }) {
  const [selection, setSelection] = useState(null)
  const [first, setFirst] = useState(null)
  const [feedback, setFeedback] = useState('')
  const next = useRef(null)
  const solved = feedback === 'correct'
  useEffect(() => { if (solved) next.current?.focus() }, [solved])

  function submit(event) {
    event.preventDefault()
    if (solved || selection === null) return
    if (!guided) {
      record(problem, selection)
      return
    }
    if (first === null) setFirst(selection)
    setFeedback(selection === lesson.answer(problem) ? 'correct' : 'retry')
  }

  return (
    <form className="lesson-question" onSubmit={submit}>
      <p>{lesson.prompt(problem, copy)}</p>
      <div className="lesson-question-model"><lesson.Diagram problem={problem} copy={copy} /></div>
      <fieldset className="array-controls geometry-options lesson-question-options" disabled={solved}>
        <legend>{copy.answerLabel}</legend>
        {lesson.choices(problem).map((choice) => (
          <label key={choice}>
            <input type="radio" name="geometry-answer" checked={selection === choice} onChange={() => setSelection(choice)} />
            {lesson.label(choice, copy)}
          </label>
        ))}
      </fieldset>
      <div className="lesson-action-row">
        {guided && <div className="lesson-feedback" role="status">{solved
          ? <p>{copy.correct} {lesson.explain(problem, copy)}</p>
          : feedback === 'retry' && lesson.hint(problem, copy)}</div>}
        {solved
          ? <button type="button" ref={next} className="lesson-primary" onClick={() => record(problem, first)}>{last ? copy.continue : copy.next}</button>
          : <button type="submit" className="lesson-primary" disabled={selection === null}>{guided ? copy.check : copy.submit}</button>}
      </div>
    </form>
  )
}

function Review({ lesson, answers, title, copy }) {
  return (
    <details className="array-review lesson-review-details">
      <summary>{title}</summary>
      <ol>
        {answers.map(({ problem, response }, index) => (
          <li key={index}>
            <p>{lesson.prompt(problem, copy)}</p>
            <lesson.Diagram problem={problem} copy={copy} reveal />
            <p>{copy.response(lesson.label(response, copy), lesson.label(lesson.answer(problem), copy))}</p>
            <p>{lesson.explain(problem, copy)}</p>
          </li>
        ))}
      </ol>
    </details>
  )
}

export default function VisualChoiceLesson({ language, backTo, lesson }) {
  const copy = lesson.copy[language]
  const [step, setStep] = useState(0)
  const [guidedAnswers, setGuidedAnswers] = useState([])
  const [independentAnswers, setIndependentAnswers] = useState([])
  const [questions, setQuestions] = useState([])
  const guided = step === 2
  const practice = guided || step === 3
  const deck = guided ? lesson.guided : questions
  const index = guided ? guidedAnswers.length : independentAnswers.length
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus() }, [step, index])

  function record(problem, response) {
    const setAnswers = guided ? setGuidedAnswers : setIndependentAnswers
    setAnswers((answers) => [...answers, { problem, response }])
    if (index + 1 === deck.length) {
      if (guided) setQuestions(lesson.generate())
      setStep(step + 1)
    }
  }

  function restart() {
    setStep(0)
    setGuidedAnswers([])
    setIndependentAnswers([])
    setQuestions([])
  }

  return (
    <LessonFrame copy={copy} step={step} backTo={backTo} data-visual-choice-lesson={lesson.slug}>
      <h3 ref={heading} tabIndex={-1}>{copy.stages[step]}{practice && ` · ${copy.question(index + 1, deck.length)}`}</h3>
      {step === 0 && <lesson.Discover copy={copy} />}
      {step === 1 && <lesson.Workspace copy={copy} language={language} />}
      {step < 2 && <button type="button" className="lesson-primary" onClick={() => setStep(step + 1)}>{copy.continue}</button>}
      {step === 3 && <p>{copy.independent}</p>}
      {practice && <Question key={`${step}-${index}`} lesson={lesson} problem={deck[index]} copy={copy} guided={guided} last={index + 1 === deck.length} record={record} />}
      {step === 4 && <>
        <div className="lesson-review-scores">
          {[[guidedAnswers, 2], [independentAnswers, 3]].map(([answers, stage]) => (
            <div key={stage}>
              <h4>{copy.stages[stage]}</h4>
              <p>{copy.score(answers.filter(({ problem, response }) => lesson.answer(problem) === response).length, answers.length)}</p>
            </div>
          ))}
        </div>
        <Review lesson={lesson} title={copy.stages[2]} answers={guidedAnswers} copy={copy} />
        <Review lesson={lesson} title={copy.stages[3]} answers={independentAnswers} copy={copy} />
        <button type="button" className="lesson-primary" onClick={restart}>{copy.restart}</button>
      </>}
    </LessonFrame>
  )
}
