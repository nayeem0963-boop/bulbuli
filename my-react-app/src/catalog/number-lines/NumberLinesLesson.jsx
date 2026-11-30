import { useEffect, useRef, useState } from 'react'
import LessonFrame from '../lessons/LessonFrame.jsx'
import {
  STEP_SIZES, LINE_MAX, GUIDED, tickPosition, moveNumber, previewSequence, sequenceFrom,
  createNumberLineQuestions, expectedNumber, isNumberLineAnswer,
} from './numberLines.js'
import { NUMBER_LINES_TEXT } from './numberLinesText.js'
import './number-lines.css'

function NumberLine({ max, position, previous = null, hidden = false, copy }) {
  const x = (value) => tickPosition(value, max, 17, 503)
  const description = hidden ? copy.unknownMarker(position) : copy.marker(position)
  const direction = previous < position ? 1 : -1
  const end = x(position)
  return (
    <svg className="number-line" viewBox="0 0 520 92" role="img" aria-label={`${copy.line(max)} ${description}`}>
      <path className="number-axis" d="M17 49H503" />
      {Array.from({ length: max + 1 }, (_, value) => (
        <g key={value} transform={`translate(${x(value)} 0)`}>
          <path className="number-tick" d="M0 44v10" />
          {(max <= 10 || value % 2 === 0) && !(hidden && value === position) && <text y="77">{value}</text>}
        </g>
      ))}
      {previous !== null && (
        <path className="number-jump" d={`M${x(previous)} 20H${end}m${-7 * direction} -6l${7 * direction} 6l${-7 * direction} 6`} />
      )}
      <path className="number-marker" d={`M${end - 6} 31h12l-6 10Z`} />
      {hidden && <text className="number-blank" x={end} y="77">?</text>}
    </svg>
  )
}

function Explorer({ copy }) {
  const [position, setPosition] = useState(0)
  const [previous, setPrevious] = useState(null)
  const [size, setSize] = useState(1)
  const [direction, setDirection] = useState(1)
  const sequence = previewSequence(position, size * direction)
  const options = Array.from({ length: LINE_MAX + 1 }, (_, index) => index)

  function jump(sign) {
    const next = moveNumber(position, size * sign)
    if (next === position) return
    setPrevious(position)
    setPosition(next)
    setDirection(sign)
  }

  return (
    <>
      <p>{copy.understand}</p>
      <NumberLine max={LINE_MAX} position={position} previous={previous} copy={copy} />
      <p role="status">
        {previous === null ? copy.marker(position)
          : copy.jump(previous, Math.abs(position - previous), copy.directions[position < previous ? 0 : 1], position)}
      </p>
      <div className="number-controls">
        <label>{copy.position}
          <select value={position} onChange={(event) => { setPosition(Number(event.target.value)); setPrevious(null) }}>
            {options.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label>{copy.size}
          <select value={size} onChange={(event) => setSize(Number(event.target.value))}>
            {STEP_SIZES.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <button type="button" aria-disabled={moveNumber(position, -size) === position} onClick={() => jump(-1)}>{copy.moveControl(copy.directions[0], size)}</button>
        <button type="button" aria-disabled={moveNumber(position, size) === position} onClick={() => jump(1)}>{copy.moveControl(copy.directions[1], size)}</button>
      </div>
      <label className="number-direction">{copy.patternDirection}
        <select value={direction} onChange={(event) => setDirection(Number(event.target.value))}>
          <option value={1}>{copy.directionsNames[1]}</option>
          <option value={-1}>{copy.directionsNames[0]}</option>
        </select>
      </label>
      <div role="status">
        <p>{copy.preview} · {sequence.join(' → ')}</p>
        {sequence.length === 1 && <p>{copy.boundary}</p>}
      </div>
    </>
  )
}

function promptFor(question, copy) {
  if (question.kind === 'move') {
    return copy.move(question.start, question.jumps, question.size, copy.directions[question.delta < 0 ? 0 : 1])
  }
  return copy[question.kind]
}

function explanation(question, copy) {
  if (question.kind === 'find') return copy.explainFind(question.target)
  if (question.kind === 'move') {
    return copy.explainMove(question.start, question.jumps, question.size, copy.directions[question.delta < 0 ? 0 : 1], expectedNumber(question))
  }
  return copy.explainPattern(question.delta, sequenceFrom(question.start, question.delta))
}

function patternTerms(question, blank) {
  return sequenceFrom(question.start, question.delta).map((value, index) => index === question.blank ? blank : value)
}

function QuestionVisual({ question, copy }) {
  if (question.kind === 'find') return <NumberLine max={10} position={question.target} hidden copy={copy} />
  if (question.kind === 'move') return <NumberLine max={LINE_MAX} position={question.start} copy={copy} />
  return (
    <div className="number-series" role="img" aria-label={patternTerms(question, copy.blank).join(', ')}>
      {patternTerms(question, '?').map((term, index) => <span aria-hidden="true" key={index}>{term}</span>)}
    </div>
  )
}

function Responses({ title, results, copy }) {
  return (
    <section className="number-review">
      <h4>{title}</h4>
      <ol>
        {results.map(({ question, answer }, index) => (
          <li key={index}>
            <p>{promptFor(question, copy)} {question.blank !== undefined && patternTerms(question, '?').join(', ')}</p>
            <p>{copy.review(answer, expectedNumber(question))}</p>
            <p>{explanation(question, copy)}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function NumberLinesLesson({ language, backTo }) {
  const copy = NUMBER_LINES_TEXT[language]
  const [step, setStep] = useState(0)
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [tried, setTried] = useState(false)
  const [guidedResults, setGuidedResults] = useState([])
  const [questions, setQuestions] = useState([])
  const [results, setResults] = useState([])
  const heading = useRef(null)
  const next = useRef(null)
  const field = useRef(null)

  const guided = step === 2
  const practice = guided || step === 3
  const deck = guided ? GUIDED : questions
  const question = deck[index]
  const locked = feedback === 'right'

  useEffect(() => { heading.current?.focus() }, [step, index])
  useEffect(() => {
    if (feedback === 'right') next.current?.focus()
    if (feedback === 'retry') field.current?.focus()
  }, [feedback])

  function resetQuestion() {
    setAnswer('')
    setFeedback(null)
    setTried(false)
  }

  function advance() {
    resetQuestion()
    if (practice && index + 1 < deck.length) {
      setIndex(index + 1)
    } else {
      if (guided) setQuestions(createNumberLineQuestions())
      setIndex(0)
      setStep(step + 1)
    }
  }

  function submit(event) {
    event.preventDefault()
    if (locked || !answer) return
    const correct = isNumberLineAnswer(question, answer)
    const response = { question, answer, correct }
    if (!guided) {
      setResults((previous) => [...previous, response])
      advance()
    } else {
      if (!tried) setGuidedResults((previous) => [...previous, response])
      setTried(true)
      setFeedback(correct ? 'right' : 'retry')
    }
  }

  function restart() {
    resetQuestion()
    setStep(0)
    setIndex(0)
    setQuestions([])
    setResults([])
    setGuidedResults([])
  }

  const retry = question?.kind === 'find' ? copy.retryFind : question?.kind === 'move' ? copy.retryMove : copy.retryPattern

  return (
    <LessonFrame copy={copy} step={step} backTo={backTo} className="number-lines-lesson" data-number-lines-lesson>
      <h3 tabIndex={-1} ref={heading} data-number-step={step}>
        {copy.stages[step]}{practice && <span> · {copy.question(index + 1, deck.length)}</span>}
      </h3>
      {step === 0 && (
        <>
          <p>{copy.discover}</p>
          <NumberLine max={10} position={4} copy={copy} />
          <p>{copy.firstExample}</p>
        </>
      )}
      {step === 1 && <Explorer copy={copy} />}
      {step < 2 && <button type="button" className="lesson-primary" onClick={advance}>{copy.continue}</button>}
      {practice && (
        <form className="number-form" onSubmit={submit}>
          {!guided && <p>{copy.independent}</p>}
          <p>{promptFor(question, copy)}</p>
          <QuestionVisual question={question} copy={copy} />
          <label className="number-answer">{copy.answer}
            <input ref={field} inputMode="numeric" value={answer} pattern="[0-9]{1,2}" maxLength={2}
              required disabled={locked} onChange={(event) => setAnswer(event.target.value)} />
          </label>
          {guided && <p role="status">{locked ? `${copy.right} ${explanation(question, copy)}` : feedback === 'retry' ? retry : ''}</p>}
          {locked
            ? <button type="button" ref={next} className="lesson-primary" onClick={advance}>{index + 1 === deck.length ? copy.continue : copy.next}</button>
            : <button type="submit" className="lesson-primary" disabled={!answer}>{guided ? copy.check : copy.submit}</button>}
        </form>
      )}
      {step === 4 && (
        <>
          <p>{copy.guidedResult(guidedResults.filter((item) => item.correct).length, guidedResults.length)}</p>
          <p>{copy.independentResult(results.filter((item) => item.correct).length, results.length)}</p>
          <Responses title={copy.guidedReview} results={guidedResults} copy={copy} />
          <Responses title={copy.independentReview} results={results} copy={copy} />
          <button type="button" className="lesson-primary" onClick={restart}>{copy.restart}</button>
        </>
      )}
    </LessonFrame>
  )
}
