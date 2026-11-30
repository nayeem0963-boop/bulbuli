import { Link } from 'react-router-dom'
import './lesson-frame.css'

export default function LessonFrame({ backTo, copy, step, children, className = '', ...attributes }) {
  return (
    <section className={`lesson-frame ${className}`} aria-labelledby="lesson-title" {...attributes}>
      <Link className="lesson-back" to={backTo}>{copy.map}</Link>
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
