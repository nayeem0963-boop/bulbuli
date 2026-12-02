import { Link } from 'react-router-dom'
import { Braces, Calculator, Keyboard, Palette } from 'lucide-react'
import {
  DISCIPLINE_DESCRIPTIONS, DISCIPLINE_LABELS, DISCIPLINES, disciplineCounts,
} from '../catalog/learningCatalog.js'
import { extraEntriesFor } from '../catalog/extraEntries.js'
import { formatDigits } from '../utils/mathHeroText.js'

const ICONS = {
  math: Calculator,
  coding: Braces,
  typing: Keyboard,
  'creative-design': Palette,
}

export default function SubjectExplorer({ text, language }) {
  const base = disciplineCounts()
  const counts = Object.fromEntries(Object.entries(base).map(([id, count]) => [id, count + extraEntriesFor(id).length])) // plus the cards added in catalog/extraEntries.js

  return (
    <section className="landing-subjects" id="subjects" aria-labelledby="subjects-title">
      <div className="landing-subjects-heading">
        <div>
          <p className="landing-eyebrow">{text.subjectsEyebrow}</p>
          <h2 id="subjects-title">{text.subjectsTitle}</h2>
        </div>
        <p>{text.subjectsText}</p>
      </div>
      <div className="landing-subject-grid" aria-label={text.coreDisciplinesLabel}>
        {DISCIPLINES.map((id) => {
          const Icon = ICONS[id]
          const count = formatDigits(String(counts[id]), language)
          const label = DISCIPLINE_LABELS[language][id]
          const countText = text.activityCount(count)
          return (
            <Link className={`landing-subject is-${id}`} key={id} to={`/${id}`} aria-label={`${label}: ${countText}`}>
              <span className="landing-subject-icon"><Icon size={27} strokeWidth={2} aria-hidden="true" /></span>
              <span className="landing-subject-title">{label}</span>
              <span className="landing-subject-description">{DISCIPLINE_DESCRIPTIONS[language][id]}</span>
              <span className="landing-subject-count">{countText}</span>
              <span className="landing-subject-arrow" aria-hidden="true">↗</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
