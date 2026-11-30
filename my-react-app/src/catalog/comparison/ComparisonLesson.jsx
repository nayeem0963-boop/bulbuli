import { useEffect, useRef, useState } from 'react'
import LessonFrame from '../lessons/LessonFrame.jsx'
import { BaseTenBlock } from '../lessons/BaseTenBlock.jsx'
import {
  SYMBOLS, GUIDED, compareNumbers, firstDifference, correctAnswer, isCorrectAnswer, createComparisonQuestions,
} from './comparison.js'
import { COMPARISON_TEXT } from './comparisonText.js'
import './comparison.css'

const LIMITS = [20, 99, 999]
const EXAMPLES = [[7, 4], [3, 6], [5, 5]]

function Collection({ value, copy }) {
  return (
    <div className="compare-dots" role="img" aria-label={copy.dots(value)}>
      {value === 0 && <span>{copy.empty}</span>}
      {Array.from({ length: value }, (_, index) => <span className="compare-dot" aria-hidden="true" key={index} />)}
    </div>
  )
}

function PlaceGroups({ value, limit, copy }) {
  const places = limit < 100 ? [10, 1] : [100, 10, 1]
  return (
    <ul className="compare-groups" role="list">
      {places.map((place) => {
        const count = Math.floor(value / place) % 10
        return (
          <li key={place}>
            <span>{copy.group(copy.places[place], count)}</span>
            {count > 0 && <BaseTenBlock place={place} />}
          </li>
        )
      })}
    </ul>
  )
}

function Pair({ values, copy, collection, limit, revealNumbers = true }) {
  return (
    <div className="compare-pair">
      {values.map((value, index) => (
        <section key={index} className="compare-panel" aria-label={copy.sides[index]}>
          {revealNumbers && <strong className="compare-number">{value}</strong>}
          {collection ? <Collection value={value} copy={copy} /> : <PlaceGroups value={value} limit={limit} copy={copy} />}
        </section>
      ))}
    </div>
  )
}

function explain(question, copy) {
  if (question.kind === 'order') return question.descending ? copy.descReason : copy.ascReason
  const [left, right] = question.values
  const diff = firstDifference(left, right)
  if (!diff) return copy.equal
  if (question.collection) return copy.smallReason(left, right)
  return copy.reason(copy.places[diff.place], diff.leftDigit, diff.rightDigit)
}

function OrderChoices({ question, selection, update, locked, copy }) {
  return (
    <fieldset className="compare-choices" disabled={locked}>
      <legend>{question.descending ? copy.desc : copy.asc}</legend>
      <div className="compare-buttons">
        {question.values.map((value) => {
          const selected = selection.includes(value)
          return (
            <button key={value} type="button" aria-disabled={selected} onClick={() => { if (!selected) update([...selection, value]) }}>
              {value}
            </button>
          )
        })}
      </div>
      <p role="status">{copy.selected} · {selection.length ? selection.join(' → ') : '—'}</p>
      <button type="button" disabled={!selection.length} onClick={() => update([])}>{copy.clear}</button>
    </fieldset>
  )
}

function ResponseList({ results, title, copy }) {
  return (
    <section className="compare-review">
      <h4>{title}</h4>
      <ol>
        {results.map(({ question, answer }, index) => {
          const expected = correctAnswer(question)
          const isOrder = question.kind === 'order'
          return (
            <li key={index}>
              <p>{isOrder
                ? `${question.descending ? copy.desc : copy.asc} ${question.values.join(', ')}`
                : copy.compareReview(...question.values)}</p>
              <p>{copy.review(isOrder ? answer.join(' → ') : answer, isOrder ? expected.join(' → ') : expected)}</p>
              <p>{explain(question, copy)}</p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default function ComparisonLesson({ language, backTo }) {
  const copy = COMPARISON_TEXT[language]
  const [step, setStep] = useState(0)
  const [range, setRange] = useState(0)
  const [values, setValues] = useState([5, 8])
  const [index, setIndex] = useState(0)
  const [symbol, setSymbol] = useState('')
  const [selection, setSelection] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [tried, setTried] = useState(false)
  const [guidedResults, setGuidedResults] = useState([])
  const [questions, setQuestions] = useState([])
  const [results, setResults] = useState([])
  const heading = useRef(null)
  const nextButton = useRef(null)

  const guided = step === 2
  const practice = guided || step === 3
  const deck = guided ? GUIDED : questions
  const question = deck[index]
  const isOrder = question?.kind === 'order'
  const answer = isOrder ? selection : symbol
  const retry = isOrder ? copy.retryOrder : question?.collection ? copy.retryCount : copy.retryCompare
  const locked = feedback === 'correct'
  const max = LIMITS[range]
  const numbers = values.map(Number)

  useEffect(() => { heading.current?.focus() }, [step, index])
  useEffect(() => { if (locked) nextButton.current?.focus() }, [locked])

  function resetResponse() {
    setSymbol('')
    setSelection([])
    setFeedback(null)
    setTried(false)
  }

  function advance() {
    resetResponse()
    if (practice && index + 1 < deck.length) {
      setIndex(index + 1)
    } else {
      if (guided) setQuestions(createComparisonQuestions())
      setIndex(0)
      setStep(step + 1)
    }
  }

  function submit(event) {
    event.preventDefault()
    if (!answer.length || locked || (isOrder && answer.length !== question.values.length)) return
    const correct = isCorrectAnswer(question, answer)
    const response = { question, answer, correct }
    if (!guided) {
      setResults((previous) => [...previous, response])
      advance()
      return
    }
    if (!tried) setGuidedResults((previous) => [...previous, response])
    setTried(true)
    setFeedback(correct ? 'correct' : 'retry')
  }

  function restart() {
    resetResponse()
    setStep(0)
    setRange(0)
    setValues([5, 8])
    setIndex(0)
    setGuidedResults([])
    setQuestions([])
    setResults([])
  }

  return (
    <LessonFrame copy={copy} step={step} backTo={backTo} className="compare-lesson" data-comparison-lesson>
      <h3 ref={heading} tabIndex={-1} data-compare-step={step}>
        {copy.stages[step]}{practice && <span> · {copy.question(index + 1, deck.length)}</span>}
      </h3>
      {step === 0 && (
        <>
          <p>{copy.discover}</p>
          <div className="compare-examples">
            {EXAMPLES.map(([left, right]) => {
              const relation = compareNumbers(left, right)
              return (
                <div className="compare-example" key={relation}>
                  <p className="compare-statement">{left} {relation} {right}</p>
                  <Pair values={[left, right]} copy={copy} collection revealNumbers={false} />
                  <p>{copy.statement(left, copy.names[relation], right)}</p>
                </div>
              )
            })}
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <p>{copy.understand}</p>
          <label className="compare-range">{copy.range}
            <select value={range} onChange={(event) => {
              const nextRange = Number(event.target.value)
              setRange(nextRange)
              setValues((previous) => previous.map((value) => Math.min(Number(value), LIMITS[nextRange])))
            }}>
              {copy.ranges.map((label, option) => <option key={label} value={option}>{label}</option>)}
            </select>
          </label>
          <div className="compare-inputs">
            {values.map((value, side) => (
              <label key={side}>{copy.sides[side]}
                <input type="number" min={0} max={max} step={1} value={value} onChange={(event) => {
                  const raw = event.target.value
                  const bounded = raw === '' ? '' : Math.min(max, Math.max(0, Math.trunc(Number(raw))))
                  setValues((previous) => previous.map((entry, position) => position === side ? bounded : entry))
                }} />
              </label>
            ))}
          </div>
          {range === 0 && <Pair values={numbers} copy={copy} collection />}
          <Pair values={numbers} copy={copy} limit={max} revealNumbers={range > 0} />
          <div role="status" className="compare-live">
            <p className="compare-statement">{numbers[0]} {compareNumbers(...numbers)} {numbers[1]}</p>
            <p>{copy.statement(numbers[0], copy.names[compareNumbers(...numbers)], numbers[1])} {explain({ kind: 'compare', values: numbers, collection: range === 0 }, copy)}</p>
          </div>
        </>
      )}
      {step < 2 && <button type="button" className="lesson-primary" onClick={advance}>{copy.continue}</button>}
      {practice && (
        <form className="compare-form" onSubmit={submit}>
          {!guided && <p>{copy.independent}</p>}
          {isOrder ? (
            <OrderChoices question={question} selection={selection} update={setSelection} locked={locked} copy={copy} />
          ) : (
            <>
              <Pair values={question.values} copy={copy} collection={question.collection} limit={Math.max(...question.values)} revealNumbers={!question.collection} />
              <fieldset className="compare-choices" disabled={locked}>
                <legend>{copy.choose}</legend>
                <div className="compare-buttons">
                  {SYMBOLS.map((option) => (
                    <label key={option} className="compare-symbol">
                      <input type="radio" name="comparison" aria-label={copy.names[option]} checked={symbol === option} onChange={() => setSymbol(option)} />
                      <span aria-hidden="true">{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          {guided && <p role="status">{locked ? `${copy.correct} ${explain(question, copy)}` : feedback === 'retry' ? retry : ''}</p>}
          {locked
            ? <button type="button" className="lesson-primary" ref={nextButton} onClick={advance}>{index === deck.length - 1 ? copy.continue : copy.next}</button>
            : <button type="submit" className="lesson-primary" disabled={isOrder ? selection.length !== question.values.length : !symbol}>{guided ? copy.check : copy.submit}</button>}
        </form>
      )}
      {step === 4 && (
        <>
          <p>{copy.guidedResult(guidedResults.filter((item) => item.correct).length, guidedResults.length)}</p>
          <p>{copy.independentResult(results.filter((item) => item.correct).length, results.length)}</p>
          <ResponseList results={guidedResults} title={copy.guidedReview} copy={copy} />
          <ResponseList results={results} title={copy.independentReview} copy={copy} />
          <button type="button" className="lesson-primary" onClick={restart}>{copy.restart}</button>
        </>
      )}
    </LessonFrame>
  )
}
