import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import LessonFrame from '../lessons/LessonFrame.jsx'
import { EMPTY_BLOCKS, totalValue } from '../place-value/placeValue.js'
import PracticeQuestion from './PracticeQuestion.jsx'
import { practiceExplanation, questionPrompt, formatResponse, reviewContext } from './practicePresentation.js'
import { PRACTICE_TEXT } from './practiceText.js'
import { LEVELS, MODES, beginPractice, generatePractice, submitPractice, advancePractice, practiceResults, practiceAnswer } from './practice.js'
import './number-world.css'

function Selection({ copy, mode, setMode, start }) {
  return (
    <>
      <p>{copy.intro}</p>
      <label className="practice-mode">{copy.modeLabel}
        <select value={mode} onChange={(event) => setMode(event.target.value)}>
          {MODES.map((option) => <option key={option} value={option}>{copy.modes[option]}</option>)}
        </select>
      </label>
      <div className="practice-levels">
        {LEVELS.map((option) => (
          <section key={option}>
            <h4>{copy.levels[option][0]}</h4>
            <p>{copy.levels[option][1]}</p>
            <button type="button" className="lesson-primary" onClick={() => start(option)}
              aria-label={`${copy.start} · ${copy.levels[option][0]}`}>{copy.start}</button>
          </section>
        ))}
      </div>
    </>
  )
}

function Review({ session, copy, language, retry, choose }) {
  const summary = practiceResults(session.results)
  return (
    <>
      <p className="practice-summary">{copy.summary(summary.total, summary.first, summary.accuracy)}</p>
      {session.mode === 'guided' && <p>{copy.eventual(summary.eventual)}</p>}
      <section>
        <h4>{copy.breakdown}</h4>
        <ul>
          {summary.skills.map(({ skill, first, total }) => (
            <li key={skill}>{copy.skills[skill]} · {copy.skillResult(first, total)}</li>
          ))}
        </ul>
      </section>
      {summary.recommendations.length > 0 && (
        <section>
          <h4>{copy.recommendations}</h4>
          <ul className="practice-recommendations">
            {summary.recommendations.map(({ skill, lesson }) => (
              <li key={skill}><Link to={`/math?lesson=${lesson}`} state={{ fromNumberWorld: true }}>{copy.recommend(copy.lessons[skill])}</Link></li>
            ))}
          </ul>
        </section>
      )}
      <section className="practice-responses">
        <h4>{copy.responses}</h4>
        <ol>
          {session.results.map(({ question, first, response }, index) => (
            <li key={index}>
              <strong>{copy.skills[question.skill]}</strong>
              <p>{questionPrompt(question, language, copy)} {reviewContext(question)}</p>
              <p>{copy.first(formatResponse(first.response))}</p>
              {!first.correct && session.mode === 'guided' && <p>{copy.final(formatResponse(response))}</p>}
              <p>{copy.correctAnswer(formatResponse(practiceAnswer(question)))}</p>
              <p>{practiceExplanation(question, language, copy)}</p>
            </li>
          ))}
        </ol>
      </section>
      <div className="practice-actions">
        <button type="button" className="lesson-primary" onClick={retry}>{copy.retry}</button>
        <button type="button" onClick={choose}>{copy.another}</button>
      </div>
    </>
  )
}

export default function NumberWorldPractice({ language, backTo }) {
  const copy = PRACTICE_TEXT[language]
  const [mode, setMode] = useState('guided')
  const [level, setLevel] = useState(null)
  const [session, setSession] = useState(null)
  const [answer, setAnswer] = useState(null)
  const [blocks, setBlocks] = useState(EMPTY_BLOCKS)
  const heading = useRef(null)
  const next = useRef(null)
  const index = session?.index
  const question = session?.questions[index]
  const locked = session?.feedback === 'correct'
  const isBuild = question?.kind === 'build'
  const isOrder = question?.kind === 'order'
  const numeric = question?.kind === 'digit-value' || question?.skill === 'sequence'
  const currentAnswer = isBuild ? totalValue(blocks) : answer
  const ready = isBuild || (isOrder ? currentAnswer?.length === question.values.length
    : numeric ? typeof currentAnswer === 'string' && /^[0-9]{1,3}$/.test(currentAnswer)
      : currentAnswer !== null)

  useEffect(() => { heading.current?.focus() }, [index])
  useEffect(() => { if (locked) next.current?.focus() }, [locked])

  function resetResponse() {
    setAnswer(null)
    setBlocks(EMPTY_BLOCKS)
  }

  function start(option) {
    setLevel(option)
    setSession(beginPractice(generatePractice(option, mode), mode))
    resetResponse()
  }

  function submit(event) {
    event.preventDefault()
    if (!ready || locked) return
    setSession(submitPractice(session, numeric ? Number(currentAnswer) : currentAnswer))
    if (mode === 'independent') resetResponse()
  }

  function advance() {
    setSession(advancePractice(session))
    resetResponse()
  }

  return (
    <LessonFrame copy={copy} step={null} backTo={backTo} className="number-world-practice" data-number-world>
      <h3 tabIndex={-1} ref={heading} data-practice-stage={question ? 'question' : session ? 'review' : 'select'}>
        {question ? copy.question(index + 1, session.questions.length) : session ? copy.review : copy.choosePractice}
      </h3>
      {!session && <Selection copy={copy} mode={mode} setMode={setMode} start={start} />}
      {question && (
        <>
          <progress aria-label={copy.completed(session.results.length, session.questions.length)}
            value={session.results.length} max={session.questions.length} />
          <p>{copy.levels[level][0]} · {copy.skills[question.skill]}</p>
          {mode === 'independent' && <p>{copy.keepGoing}</p>}
          <form className="practice-form" onSubmit={submit}>
            <PracticeQuestion question={question} language={language} copy={copy} answer={answer} update={setAnswer}
              blocks={blocks} setBlocks={setBlocks} locked={locked} />
            {mode === 'guided' && (
              <p className="practice-feedback" role="status">
                {session.feedback && `${locked ? copy.correct : copy.hint} ${practiceExplanation(question, language, copy, !locked)}`}
              </p>
            )}
            {locked
              ? <button type="button" className="lesson-primary" ref={next} onClick={advance}>{index + 1 === session.questions.length ? copy.review : copy.next}</button>
              : <button type="submit" className="lesson-primary" disabled={!ready}>{mode === 'guided' ? copy.check : copy.submit}</button>}
          </form>
        </>
      )}
      {session && !question && <Review session={session} copy={copy} language={language} retry={() => start(level)} choose={() => setSession(null)} />}
    </LessonFrame>
  )
}
