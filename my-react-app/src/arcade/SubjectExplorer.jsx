import { Link } from 'react-router-dom'
import { Atom, Braces, Calculator, Keyboard, Shapes } from 'lucide-react'
import { playPath } from './zone.js'

const subjects = [
  { id: 'math', Icon: Calculator },
  { id: 'shapes', Icon: Shapes },
  { id: 'science', Icon: Atom },
  { id: 'coding', Icon: Braces },
  { id: 'language', Icon: Keyboard },
]

export default function SubjectExplorer({ text, search }) {
  const showGames = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = document.getElementById('games')
    if (!target) return
    const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
    target.focus({ preventScroll: true })
  }

  return (
    <section className="landing-subjects" id="subjects" aria-labelledby="subjects-title">
      <div className="landing-subjects-heading">
        <div>
          <p className="landing-eyebrow">{text.subjectsEyebrow}</p>
          <h2 id="subjects-title">{text.subjectsTitle}</h2>
        </div>
        <p>{text.subjectsText}</p>
      </div>
      <div className="landing-subject-grid">
        {subjects.map(({ id, Icon }) => {
          const [title, description] = text.subjects[id]
          const content = (
            <>
              <span className="landing-subject-icon"><Icon size={27} strokeWidth={2} aria-hidden="true" /></span>
              <span className="landing-subject-title">{title}</span>
              <span className="landing-subject-description">{description}</span>
              <span className="landing-subject-arrow" aria-hidden="true">↗</span>
            </>
          )
          return (
            <Link className={`landing-subject is-${id}`} key={id} to={`${playPath(id, search)}#games`} onClick={showGames} preventScrollReset>
              {content}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
