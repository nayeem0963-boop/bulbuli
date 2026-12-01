import { useEffect, useRef, useState } from 'react'
import LessonFrame from '../lessons/LessonFrame.jsx'
import Basket from '../counting/Basket.jsx'
import { COUNTING_TEXT } from '../counting/countingText.js'
import NumberLine from '../number-lines/NumberLine.jsx'
import { NUMBER_LINES_TEXT } from '../number-lines/numberLinesText.js'
import {
  MAX_QUANTITY, OPERATIONS, quantityLimit, result, equation, setWorkspace, EXAMPLES, GUIDED,
  createArithmeticQuestions, correctAnswer, optionsFor, isArithmeticAnswer, summarizeArithmetic,
} from './arithmetic.js'
import { ARITHMETIC_TEXT } from './arithmeticText.js'
import './join-take-away.css'

function Groups({ scenario, copy, language, showResult }) {
  const { start, operation, change } = scenario
  const groups = [['start', start], [operation, change]]
  if (showResult) groups.push(['total', result(scenario)])
  return (
    <div className="arithmetic-groups">
      {groups.map(([name, count]) => (
        <section className={`arithmetic-group is-${name}`} key={name}>
          <h4>{copy.quantity(copy.groups[name], count)}</h4>
          <Basket count={count} copy={COUNTING_TEXT[language]} />
        </section>
      ))}
    </div>
  )
}

function Quantity({ value, max, label, update }) {
  return (
    <label>{label}
      <select value={value} onChange={(event) => update(Number(event.target.value))}>
        {Array.from({ length: max + 1 }, (_, index) => <option key={index}>{index}</option>)}
      </select>
    </label>
  )
}

function Workspace({ copy, language }) {
  const [scenario, update] = useState({ operation: 'join', start: 3, change: 2 })
  const change = (patch) => update((previous) => setWorkspace(previous, patch))
  const total = result(scenario)
  return (
    <>
      <p>{copy.understand}</p>
      <div className="arithmetic-controls">
        <label>{copy.operation}
          <select value={scenario.operation} onChange={(event) => change({ operation: event.target.value })}>
            {OPERATIONS.map((operation) => <option key={operation} value={operation}>{copy.names[operation]}</option>)}
          </select>
        </label>
        <Quantity value={scenario.start} max={MAX_QUANTITY} label={copy.starting} update={(start) => change({ start })} />
        <Quantity value={scenario.change} max={quantityLimit(scenario.start, scenario.operation)}
          label={copy.change[scenario.operation]} update={(amount) => change({ change: amount })} />
      </div>
      <Groups scenario={scenario} copy={copy} language={language} showResult />
      <p className="arithmetic-equation" role="status">{equation(scenario)}</p>
      <NumberLine max={MAX_QUANTITY} position={total} previous={scenario.change ? scenario.start : null} copy={NUMBER_LINES_TEXT[language]} />
    </>
  )
}

function explanation(question, copy) {
  const { start, change, operation } = question
  if (change === 0) return copy.explain[operation === 'join' ? 'zeroJoin' : 'zeroTake'](start)
  if (operation === 'take' && start === change) return copy.explain.all(start)
  return copy.explain[operation](start, change, result(question))
}

function promptFor(question, copy) {
  if (question.kind === 'story') return copy.word[question.operation](question.start, question.change)
  if (question.kind === 'symbolic') return copy.symbolic
  return question.kind === 'match' ? copy.match : copy.find
}

function Responses({ answers, copy, title, guided }) {
  const summary = summarizeArithmetic(answers)
  return (
    <section className="arithmetic-review">
      <h4>{title}</h4>
      <p>{copy.first(summary.firstCorrect, summary.total)} {guided && copy.eventual(summary.finalCorrect, summary.total)}</p>
      <ul>
        {summary.byOperation.map(({ operation, total, firstCorrect }) => (
          <li key={operation}>{copy.names[operation]} · {copy.first(firstCorrect, total)}</li>
        ))}
      </ul>
      <ol>
        {answers.map(({ question, first, response }, index) => (
          <li key={index}>
            <p>{promptFor(question, copy)}</p>
            <p>{copy.response(first, response, correctAnswer(question))}</p>
            <p>{equation(question)}. {explanation(question, copy)}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function JoinTakeAwayLesson({ language, backTo }) {
  const copy = ARITHMETIC_TEXT[language]
  const [step, setStep] = useState(0)
  const [example, setExample] = useState(0)
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState(null)
  const [first, setFirst] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [guidedAnswers, setGuidedAnswers] = useState([])
  const [questions, setQuestions] = useState([])
  const [independentAnswers, setIndependentAnswers] = useState([])
  const heading = useRef(null)
  const next = useRef(null)
  const guided = step === 2
  const practice = guided || step === 3
  const deck = guided ? GUIDED : questions
  const question = deck[index]
  const locked = feedback === 'correct'
  const worked = EXAMPLES[example]

  useEffect(() => { heading.current?.focus() }, [step, index])
  useEffect(() => { if (locked) next.current?.focus() }, [locked])

  function advance() {
    setAnswer(null)
    setFirst(null)
    setFeedback(null)
    if (practice && index + 1 < deck.length) setIndex(index + 1)
    else {
      if (guided) setQuestions(createArithmeticQuestions())
      setIndex(0)
      setStep(step + 1)
    }
  }

  function submit(event) {
    event.preventDefault()
    if (answer === null || locked) return
    const correct = isArithmeticAnswer(question, answer)
    if (!guided) {
      setIndependentAnswers((previous) => [...previous, { question, first: answer, response: answer }])
      advance()
      return
    }
    const initial = first ?? answer
    setFirst(initial)
    if (correct) setGuidedAnswers((previous) => [...previous, { question, first: initial, response: answer }])
    setFeedback(correct ? 'correct' : 'retry')
  }

  function restart() {
    setStep(0)
    setExample(0)
    setIndex(0)
    setAnswer(null)
    setFirst(null)
    setFeedback(null)
    setGuidedAnswers([])
    setQuestions([])
    setIndependentAnswers([])
  }

  const hint = question?.change === 0 ? 'zero'
    : question?.operation === 'take' && question.start === question.change ? 'all'
      : question?.operation

  const flowActions = step < 2 ? (
    <button className="lesson-primary" type="button" onClick={advance}>{copy.continue}</button>
  ) : practice ? (
    locked ? <button className="lesson-primary" type="button" ref={next} onClick={advance}>{index + 1 === deck.length ? copy.continue : copy.next}</button> : <button className="lesson-primary" type="submit" form="lesson-form" disabled={answer === null}>{guided ? copy.check : copy.submit}</button>
  ) : step === 4 ? (
    <button className="lesson-primary" type="button" onClick={restart}>{copy.restart}</button>
  ) : null

  return (
    <LessonFrame copy={copy} step={step} backTo={backTo} className="arithmetic-lesson" data-join-take-away
      actions={flowActions}>
      <h3 ref={heading} data-arithmetic-step={step} tabIndex={-1}>
        {copy.stages[step]}{practice && <span> · {copy.question(index + 1, deck.length)}</span>}
      </h3>
      {step === 0 && (
        <>
          <p>{copy.discover}</p>
          <ul className="arithmetic-symbols">{copy.symbols.map((symbol) => <li key={symbol}>{symbol}</li>)}</ul>
          <div className="arithmetic-examples">
            {EXAMPLES.map((scenario, option) => (
              <button key={equation(scenario)} type="button" aria-pressed={example === option}
                onClick={() => setExample(option)}>{equation(scenario)}</button>
            ))}
          </div>
          <Groups scenario={worked} copy={copy} language={language} showResult />
          <p role="status">{explanation(worked, copy)}</p>
        </>
      )}
      {step === 1 && <Workspace copy={copy} language={language} />}
      {practice && (
        <form id="lesson-form" className="arithmetic-form" onSubmit={submit}>
          {!guided && <p>{copy.independent}</p>}
          <p>{promptFor(question, copy)}</p>
          {question.kind === 'symbolic' && <div className="arithmetic-equation">{equation(question, '?')}</div>}
          {['visual', 'match'].includes(question.kind) && <Groups scenario={question} copy={copy} language={language} />}
          <fieldset className="arithmetic-choices" disabled={locked}>
            <legend>{copy.choose}</legend>
            {optionsFor(question).map((option) => (
              <label key={option}>
                <input type="radio" name="arithmetic-answer" checked={option === answer} onChange={() => setAnswer(option)} />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          {guided && (
            <p role="status">
              {locked ? `${copy.correct} ${equation(question)}. ${explanation(question, copy)}` : feedback === 'retry' ? copy.hint[hint] : ''}
            </p>
          )}
        </form>
      )}
      {step === 4 && (
        <>
          <Responses answers={guidedAnswers} copy={copy} title={copy.guidedReview} guided />
          <Responses answers={independentAnswers} copy={copy} title={copy.independentReview} />
          {summarizeArithmetic([...guidedAnswers, ...independentAnswers]).byOperation
            .filter(({ firstCorrect, total }) => firstCorrect < total)
            .map(({ operation }) => <p key={operation}>{copy.recommend[operation]}</p>)}
          <p>{copy.keep}</p>
        </>
      )}
    </LessonFrame>
  )
}
