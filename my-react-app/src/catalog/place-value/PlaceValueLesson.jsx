import { useEffect, useRef, useState } from 'react'
import LessonFrame from '../lessons/LessonFrame.jsx'
import {
  PLACES, EMPTY_BLOCKS, MAX_VALUE, totalValue, digitsFor, expandedForm, changeBlock,
  exchangeBlocks, GUIDED_QUESTIONS, createPlaceQuestions, expectedAnswer, isPlaceAnswer,
} from './placeValue.js'
import { PLACE_TEXT } from './placeValueText.js'
import './place-value.css'

function Block({ place }) {
  const columns = place === 1 ? 1 : 10
  const rows = place === 100 ? 10 : 1
  const lines = [
    ...Array.from({ length: columns - 1 }, (_, i) => `M${i + 1} 0v${rows}`),
    ...Array.from({ length: rows - 1 }, (_, i) => `M0 ${i + 1}h${columns}`),
  ].join('')
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${columns} ${rows}`} width={columns * 9} height={rows * 9} style={{ '--block-columns': columns }}>
      <rect width={columns} height={rows} rx=".12" />
      <path d={lines} />
    </svg>
  )
}

function Blocks({ blocks, copy, setBlocks, showTotal = true }) {
  const total = totalValue(blocks)
  const edit = Boolean(setBlocks)
  return (
    <div className="place-workspace" aria-label={copy.workspace}>
      <div className="place-columns">
        {PLACES.map((place, index) => {
          const count = blocks[index]
          return (
            <section className="place-column" key={place}>
              <h4>{copy.names[index]}</h4>
              <div className="place-collection" role="img" aria-label={copy.counter(count, copy.blocks[index])} aria-live={edit ? 'polite' : undefined}>
                {count === 0 && <span>{copy.empty}</span>}
                {Array.from({ length: count > 4 ? 1 : count }, (_, item) => <Block key={item} place={place} />)}
                {count > 4 && <span aria-hidden="true">× {count}</span>}
              </div>
              {edit && (
                <div className="place-actions">
                  <button type="button" disabled={count === 0} onClick={() => setBlocks((previous) => changeBlock(previous, index, -1))}>− {copy.remove(place)}</button>
                  <button type="button" disabled={total + place > MAX_VALUE} onClick={() => setBlocks((previous) => changeBlock(previous, index, 1))}>+ {copy.add(place)}</button>
                </div>
              )}
            </section>
          )
        })}
      </div>
      {edit && (
        <>
          <div className="place-trades">
            {[1, 2].map((index) => (
              <button type="button" key={index} disabled={blocks[index] < 10} onClick={() => setBlocks((previous) => exchangeBlocks(previous, index))}>{copy.trade[index - 1]}</button>
            ))}
          </div>
          {showTotal && <p className="place-total" role="status">{copy.total(total, expandedForm(total))} {total === 0 && copy.zero}</p>}
        </>
      )}
    </div>
  )
}

const explanation = (question, copy) => question.kind === 'position'
  ? copy.explainPosition(expectedAnswer(question), copy.names[question.place], expectedAnswer(question) * PLACES[question.place])
  : copy.explainValue(question.value, expandedForm(question.value))

function Question({ question, copy, blocks, setBlocks, input, setInput, feedback, independent }) {
  if (question.kind === 'build') {
    return <><p>{copy.build(question.value)}</p><Blocks blocks={blocks} copy={copy} setBlocks={feedback ? undefined : setBlocks} showTotal={!independent} /></>
  }

  const prompt = question.kind === 'position' ? copy.position(question.value, copy.names[question.place])
    : question.kind === 'expanded' ? copy.expression(question.value) : copy.blockQuestion
  if (question.kind === 'expanded') {
    const alternatives = [question.value, ...[10, 100, 1].map((delta) => (question.value + delta) % 1000)]
      .sort((a, b) => a % 13 - b % 13)
    return (
      <fieldset className="place-answers" disabled={feedback}>
        <legend>{prompt}</legend>
        {alternatives.map((value) => {
          const form = expandedForm(value)
          return <label key={value}><input type="radio" name="expanded-form" checked={input === form} onChange={() => setInput(form)} /> {form}</label>
        })}
      </fieldset>
    )
  }

  return (
    <>
      {question.kind === 'blocks' && <Blocks blocks={digitsFor(question.value)} copy={copy} />}
      <label className="place-input">
        {prompt}
        <input inputMode="numeric" pattern="[0-9]{1,3}" maxLength={3} required value={input} disabled={feedback}
          onChange={(event) => setInput(event.target.value)} />
      </label>
    </>
  )
}

export default function PlaceValueLesson({ language, backTo }) {
  const copy = PLACE_TEXT[language]
  const [step, setStep] = useState(0)
  const [index, setIndex] = useState(0)
  const [blocks, setBlocks] = useState(EMPTY_BLOCKS)
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [retried, setRetried] = useState(false)
  const [guidedCorrect, setGuidedCorrect] = useState(0)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState([])
  const heading = useRef(null)
  const next = useRef(null)
  const guided = step === 2
  const independent = step === 3
  const practice = guided || independent
  const deck = guided ? GUIDED_QUESTIONS : questions
  const question = deck[index]

  useEffect(() => { heading.current?.focus() }, [step, index])
  useEffect(() => { if (feedback === 'correct') next.current?.focus() }, [feedback])

  function resetItem() {
    setBlocks(EMPTY_BLOCKS)
    setInput('')
    setFeedback(null)
    setRetried(false)
  }

  function advance() {
    resetItem()
    if (practice && index < deck.length - 1) {
      setIndex(index + 1)
    } else {
      if (guided) setQuestions(createPlaceQuestions())
      setIndex(0)
      setStep(step + 1)
    }
  }

  function submit(event) {
    event.preventDefault()
    if (feedback === 'correct' || (question.kind !== 'build' && input === '')) return
    const answer = question.kind === 'build' ? totalValue(blocks) : question.kind === 'expanded' ? input : Number(input)
    const correct = isPlaceAnswer(question, answer)
    if (independent) {
      setAnswers((previous) => [...previous, { question, answer, correct }])
      advance()
    } else if (correct) {
      if (!retried) setGuidedCorrect((value) => value + 1)
      setFeedback('correct')
    } else {
      setRetried(true)
      setFeedback('retry')
    }
  }

  function restart() {
    resetItem()
    setIndex(0)
    setStep(0)
    setGuidedCorrect(0)
    setQuestions([])
    setAnswers([])
  }

  return (
    <LessonFrame backTo={backTo} copy={copy} step={step} data-place-value-lesson>
      <h3 ref={heading} tabIndex={-1} data-place-step={step}>
        {copy.stages[step]}{practice && <span> · {copy.question(index + 1, deck.length)}</span>}
      </h3>
      {step === 0 && <><p>{copy.discover}</p><Blocks blocks={[1, 1, 1]} copy={copy} /><p>{copy.example}</p></>}
      {step === 1 && <><p>{copy.understand}</p><Blocks blocks={blocks} copy={copy} setBlocks={setBlocks} /></>}
      {step < 2 && <button className="lesson-primary" type="button" onClick={advance}>{copy.continue}</button>}
      {practice && (
        <form onSubmit={submit} className="place-form">
          {independent && <p>{copy.independent}</p>}
          <Question question={question} copy={copy} blocks={blocks} setBlocks={setBlocks} input={input} setInput={setInput} feedback={feedback === 'correct'} independent={independent} />
          {guided && (
            <p role="status">{feedback === 'correct' ? `${copy.correct} ${explanation(question, copy)}` : feedback === 'retry' ? copy.retry[question.kind] : ''}</p>
          )}
          {feedback === 'correct'
            ? <button type="button" className="lesson-primary" ref={next} onClick={advance}>{index === deck.length - 1 ? copy.continue : copy.next}</button>
            : <button type="submit" className="lesson-primary" disabled={question.kind !== 'build' && !input}>{guided ? copy.check : copy.submit}</button>}
        </form>
      )}
      {step === 4 && (
        <>
          <p>{copy.guidedResult(guidedCorrect, GUIDED_QUESTIONS.length)}</p>
          <p>{copy.independentResult(answers.filter(({ correct }) => correct).length, answers.length)}</p>
          <ol className="place-review">{answers.map(({ question: item, answer }, i) => (
            <li key={item.kind}>{copy.answerReview(i + 1, answer, expectedAnswer(item))} {explanation(item, copy)}</li>
          ))}</ol>
          <button type="button" className="lesson-primary" onClick={restart}>{copy.restart}</button>
        </>
      )}
    </LessonFrame>
  )
}
