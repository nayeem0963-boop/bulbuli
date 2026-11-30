import { Link, useLocation } from 'react-router-dom'
import './lesson-frame.css'

export default function LessonFrame({ backTo, copy, step, children, className = '', ...attributes }) {
  const { state } = useLocation()
  return (
    <section className={`lesson-frame ${className}`} aria-labelledby="lesson-title" {...attributes}>
      <div className="lesson-navigation">
        <Link className="lesson-back" to={backTo}>{copy.map}</Link>
        {state?.fromNumberWorld && <Link className="lesson-back" to="/math?practice=number-world">{copy.backToPractice}</Link>}
      </div>
      <h2 id="lesson-title">{copy.title}</h2>
      {step !== null && <ol className="lesson-steps" aria-label={copy.step(step + 1)} role="list">
        {copy.stages.map((stage, index) => (
          <li key={stage} aria-current={step === index ? 'step' : undefined}>
            <span>{index + 1}</span> <span>{stage}</span>
          </li>
        ))}
      </ol>}
      {children}
    </section>
  )
}
