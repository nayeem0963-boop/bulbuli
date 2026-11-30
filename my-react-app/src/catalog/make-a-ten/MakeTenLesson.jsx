import { useEffect, useRef, useState } from 'react'
import LessonFrame from '../lessons/LessonFrame.jsx'
import TensAndOnes from '../lessons/TensAndOnes.jsx'
import { totalValue } from '../place-value/placeValue.js'
import { EXAMPLES, GUIDED, makeTenModel, generateMakeTen, makeTenAnswer, makeTenOptions } from './makeTen.js'
import { MAKE_TEN_TEXT } from './makeTenText.js'

function Workspace({ copy }) {
  const [example, setExample] = useState(0)
  const [phase, setPhase] = useState(0)
  const problem = EXAMPLES[example]
  const { initial, joined, grouped } = makeTenModel(problem)
  const blocks = [initial, joined, grouped][phase]
  const total = totalValue(blocks)

  return (
    <>
      <p>{copy.workspace}</p>
      <div className="exchange-workspace">
        <div className="exchange-workspace-total" role="status">
          <p>{copy.total} <strong data-make-ten-total>{total}</strong></p>
          {phase > 0 && <p><strong>{problem.start} + {problem.add} = {total}</strong></p>}
          {phase === 2 && <p>{copy.note}</p>}
          <span className="exchange-sr-only">{copy.blocks(blocks[1], blocks[2], total)}</span>
        </div>
        <div className="exchange-workspace-model"><TensAndOnes value={blocks} copy={copy} /></div>
        <div className="exchange-workspace-controls">
          <label className="exchange-select">{copy.choose}
            <select value={example} onChange={(event) => { setExample(Number(event.target.value)); setPhase(0) }}>
              {EXAMPLES.map(({ start, add }, index) => <option key={start} value={index}>{start} + {add}</option>)}
            </select>
          </label>
          <div className="exchange-actions">
            <button type="button" aria-disabled={phase !== 0} onClick={() => { if (phase === 0) setPhase(1) }}>{copy.add(problem.add)}</button>
            <button type="button" aria-disabled={phase !== 1} onClick={() => { if (phase === 1) setPhase(2) }}>{copy.bundle}</button>
            <button type="button" onClick={() => setPhase(0)}>{copy.restart}</button>
          </div>
        </div>
      </div>
    </>
  )
}

function explanation(question, copy) {
  const { joined, grouped } = makeTenModel(question)
  return copy.explanation(joined[2], grouped[1], grouped[2], totalValue(grouped))
}

function Review({ answers, title, guided, copy }) {
  const correct = answers.filter(({ question, first }) => first === makeTenAnswer(question)).length
  return (
    <section className="exchange-review">
      <h4>{title}</h4>
      <p>{copy.accuracy(correct, answers.length)} {guided && copy.eventual(answers.length)}</p>
      <ol>
        {answers.map(({ question, first, answer }, index) => (
          <li key={index}>
            <p>{copy.prompt[question.kind](question.start, question.add)}</p>
            <p>{copy.response(first, answer, makeTenAnswer(question))}</p>
            <p>{explanation(question, copy)}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function MakeTenLesson({ language, backTo }) {
  const copy = MAKE_TEN_TEXT[language]
  const [step, setStep] = useState(0)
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

  useEffect(() => { heading.current?.focus() }, [step, index])
  useEffect(() => { if (locked) next.current?.focus() }, [locked])

  function resetResponse() {
    setAnswer(null)
    setFirst(null)
    setFeedback(null)
  }

  function advance() {
    resetResponse()
    if (practice && index + 1 < deck.length) setIndex(index + 1)
    else {
      if (guided) setQuestions(generateMakeTen())
      setIndex(0)
      setStep(step + 1)
    }
  }

  function submit(event) {
    event.preventDefault()
    if (answer === null || locked) return
    if (!guided) {
      setIndependentAnswers((items) => [...items, { question, first: answer, answer }])
      advance()
      return
    }
    const initial = first ?? answer
    setFirst(initial)
    const correct = answer === makeTenAnswer(question)
    if (correct) setGuidedAnswers((items) => [...items, { question, first: initial, answer }])
    setFeedback(correct ? 'correct' : 'hint')
  }

  function restart() {
    resetResponse()
    setStep(0)
    setIndex(0)
    setGuidedAnswers([])
    setIndependentAnswers([])
    setQuestions([])
  }

  return (
    <LessonFrame copy={copy} step={step} backTo={backTo} data-make-ten-lesson>
      <h3 ref={heading} tabIndex={-1} data-make-ten-step={step}>
        {copy.stages[step]}{practice && <span> · {copy.question(index + 1, deck.length)}</span>}
      </h3>
      {step === 0 && (
        <>
          <p>{copy.intro}</p>
          <div className="exchange-examples">
            {Object.values(makeTenModel(EXAMPLES[0])).map((blocks, index) => (
              <section key={copy.stagesExample[index]}>
                <h4>{copy.stagesExample[index]}</h4>
                <TensAndOnes value={blocks} copy={copy} />
              </section>
            ))}
          </div>
          <strong className="exchange-equation">27 + 5 = 32</strong>
        </>
      )}
      {step === 1 && <Workspace copy={copy} />}
      {step < 2 && <button type="button" className="lesson-primary" onClick={advance}>{copy.continue}</button>}
      {practice && (
        <form className="exchange-form" onSubmit={submit}>
          {!guided && <p>{copy.independent}</p>}
          <p>{copy.prompt[question.kind](question.start, question.add)}</p>
          {guided && <TensAndOnes value={makeTenModel(question).initial} copy={copy} />}
          <fieldset className="exchange-choices" disabled={locked}>
            <legend>{copy.answer}</legend>
            {makeTenOptions(question).map((option) => (
              <label key={option}>
                <input type="radio" name="make-ten-answer" checked={answer === option} onChange={() => setAnswer(option)} />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          {guided && <p role="status">{locked ? `${copy.correct} ${explanation(question, copy)}` : feedback === 'hint' ? copy.hint[question.kind] : ''}</p>}
          {locked
            ? <button type="button" ref={next} className="lesson-primary" onClick={advance}>{index + 1 === deck.length ? copy.continue : copy.next}</button>
            : <button type="submit" className="lesson-primary" disabled={answer === null}>{guided ? copy.check : copy.submit}</button>}
        </form>
      )}
      {step === 4 && (
        <>
          <Review answers={guidedAnswers} title={copy.guidedReview} copy={copy} guided />
          <Review answers={independentAnswers} title={copy.independentReview} copy={copy} />
          <button type="button" className="lesson-primary" onClick={restart}>{copy.restart}</button>
        </>
      )}
    </LessonFrame>
  )
}
