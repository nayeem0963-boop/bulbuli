import { useContext, useEffect, useState } from 'react'
import { MathJourneyContext } from '../mathJourney.js'
import { Link, useLocation } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { LessonActionsContext } from './lessonActionsContext.js'
import { MochiArt } from '../../avatars/BirdArt.jsx'
import './lesson-frame.css'

/* Renders its children into the pinned action bar. Pair a submit button with its form via the `form` attribute. */
export function LessonAction({ children }) {
  const node = useContext(LessonActionsContext)
  return node ? createPortal(children, node) : null
}

/*
 * Lesson shell. Four zones:
 *   top bar + progress track  ·  stage (the activity)  ·  coach (words + audio)  ·  action bar
 * Lessons that pass `stage` / `coach` / `actions` get the zoned layout. Lessons that
 * still pass only `children` keep their own content flow under the new top bar.
 */
export default function LessonFrame({ backTo, copy, step, children, className = '', stage, coach, actions, coachFirst = false, speaking = false, ...attributes }) {
  const { state } = useLocation()
  const { slug, record } = useContext(MathJourneyContext) ?? {}
  const [actionNode, setActionNode] = useState(null)
  const completed = step === 4
  const zoned = stage !== undefined
  useEffect(() => { if (slug && record) record(slug, completed) }, [slug, record, completed])
  return (
    <section className={`lesson-frame ${zoned ? 'lesson-frame-zoned' : 'lesson-frame-flow'} ${className}`} aria-labelledby="lesson-title" {...attributes}>
      <header className="lesson-header">
        <div className="lesson-topbar">
          <div className="lesson-navigation">
            <Link className="lesson-back" to={backTo}>
              <span className="lesson-back-icon" aria-hidden="true">‹</span>
              <span className="lesson-back-text">{copy.map}</span>
            </Link>
            {state?.fromNumberWorld && <Link className="lesson-back" to="/math?practice=number-world"><span className="lesson-back-text">{copy.backToPractice}</span></Link>}
          </div>
          <h2 id="lesson-title">{copy.title}</h2>
        </div>
        {step !== null && <div className="lesson-progress">
          <ol className="lesson-steps" aria-label={copy.step(step + 1)} role="list">
            {copy.stages.map((stageName, index) => (
              <li key={stageName} aria-current={step === index ? 'step' : undefined} data-done={index < step ? '' : undefined}>
                <span className="lesson-step-number" aria-hidden="true">{index < step ? '✓' : index + 1}</span>
                <span className="lesson-step-name">{stageName}</span>
              </li>
            ))}
          </ol>
          <p className="lesson-current-step" aria-hidden="true">{copy.step(step + 1)} · {copy.stages[step]}</p>
        </div>}
      </header>
      {completed && <p className="lesson-celebration" role="status"><span aria-hidden="true">★</span> {copy.lessonComplete}</p>}
      {zoned ? (
        <div className={coachFirst ? 'lesson-zones lesson-zones-banner' : 'lesson-zones'}>
          <div className="lesson-stage">{stage}</div>
          <aside className="lesson-coach">
            <MochiArt className="lesson-coach-mascot" animated speaking={speaking} />
            <div className="lesson-coach-body">{coach}</div>
          </aside>
          {actions && <div className="lesson-actions">{actions}</div>}
        </div>
      ) : (
        <LessonActionsContext.Provider value={actionNode}>
          <div className="lesson-stage lesson-flow">{children}</div>
          <div className="lesson-actions lesson-actions-flow" ref={setActionNode}>{actions}</div>
        </LessonActionsContext.Provider>
      )}
      {completed && <Link className="lesson-back lesson-review-back" to={backTo}>{copy.map}</Link>}
    </section>
  )
}
