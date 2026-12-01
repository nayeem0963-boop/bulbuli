import { useContext, useEffect } from 'react'
import { MathJourneyContext } from '../mathJourney.js'
import { Link, useLocation } from 'react-router-dom'
import './lesson-frame.css'

export default function LessonFrame({ backTo, copy, step, children, className = '', ...attributes }) {
  const { state } = useLocation()
  const { slug, record } = useContext(MathJourneyContext) ?? {}
  const completed = step === 4
  useEffect(() => { if (slug && record) record(slug, completed) }, [slug, record, completed])
  return (
    <section className={`lesson-frame ${className}`} aria-labelledby="lesson-title" {...attributes}>
      <header className="lesson-header">
        <div className="lesson-navigation">
          <Link className="lesson-back" to={backTo}>{copy.map}</Link>
          {state?.fromNumberWorld && <Link className="lesson-back" to="/math?practice=number-world">{copy.backToPractice}</Link>}
        </div>
        <h2 id="lesson-title">{copy.title}</h2>
        {step !== null && <div className="lesson-progress">
          <ol className="lesson-steps" aria-label={copy.step(step + 1)} role="list">
            {copy.stages.map((stage, index) => (
              <li key={stage} aria-current={step === index ? 'step' : undefined}>
                <span className="lesson-step-number" aria-hidden="true">{index + 1}</span>
                <span className="lesson-step-name">{stage}</span>
              </li>
            ))}
          </ol>
          <p className="lesson-current-step" aria-hidden="true">{copy.step(step + 1)} · {copy.stages[step]}</p>
        </div>}
      </header>
      {completed && <p className="lesson-celebration" role="status"><span aria-hidden="true">★</span> {copy.lessonComplete}</p>}
      {children}
      {completed && <Link className="lesson-back lesson-review-back" to={backTo}>{copy.map}</Link>}
    </section>
  )
}
