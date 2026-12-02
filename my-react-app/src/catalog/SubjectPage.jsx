import { Link, Navigate, useLocation } from 'react-router-dom'
import ArcadeHeader from '../arcade/ArcadeHeader.jsx'
import { ARCADE_TEXT } from '../arcade/text.js'
import { useLanguage } from '../arcade/preferences.js'
import { activeMathExperience } from './lessons/lessonRoutes.js'
import SubjectDashboard from './SubjectDashboard.jsx'
import {
  DISCIPLINE_DESCRIPTIONS, DISCIPLINE_LABELS, DISCIPLINES,
  disciplineCounts, entriesForDiscipline,
} from './learningCatalog.js'
import { formatDigits } from '../utils/mathHeroText.js'
import { extraEntriesFor, withExtraEntries } from './extraEntries.js'
import './subject-page.css'

const SUBJECT_IDS = DISCIPLINES

export default function SubjectPage({ discipline, theme, onToggleTheme, playerId }) {
  const { search } = useLocation()
  const [language] = useLanguage()
  const text = ARCADE_TEXT[language]
  if (!SUBJECT_IDS.includes(discipline)) return <Navigate to="/" replace />
  const id = discipline
  const title = id === 'math'
    ? (language === 'bn' ? 'গণিত একাডেমি' : 'Math Academy')
    : DISCIPLINE_LABELS[language][id]
  const entries = withExtraEntries(id, entriesForDiscipline(id))
  const count = String(disciplineCounts()[id] + extraEntriesFor(id).length)

  const mathHeading = id === 'math' ? { title, description: DISCIPLINE_DESCRIPTIONS[language][id], count: text.activityCount(count) } : null

  return (
    <div className="arcade subject-page" lang={language} data-subject={id}>
      <ArcadeHeader theme={theme} onToggleTheme={onToggleTheme} back={{ to: '/', label: text.subjectHomeLabel }} />
      <main id="main" className="subject-main">
        {mathHeading && activeMathExperience(search) && <h1 className="math-visually-hidden">{title}</h1>}
        {!mathHeading && <header className={`subject-heading is-${id}`}>
          <p className="landing-eyebrow">{text.subjectPageEyebrow}</p>
          <h1>{title}</h1>
          <p>{DISCIPLINE_DESCRIPTIONS[language][id]}</p>
          <span className="subject-count" aria-live="polite">{text.activityCount(id === 'math' ? count : formatDigits(count, language))}</span>
        </header>}
        {entries.length > 0 ? (
          <SubjectDashboard
            discipline={id}
            entries={entries}
            playerId={playerId}
            language={language}
            text={text}
            search={search}
            mathHeading={mathHeading}
          />
        ) : <p>{text.subjectComingSoon}</p>}
        <Link className="subject-home-link" to="/">{text.subjectHomeLabel}</Link>
      </main>
      <footer className="arcade-footer"><p>{text.footer}</p></footer>
    </div>
  )
}
