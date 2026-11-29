import { Link, useLocation, useParams } from 'react-router-dom'
import ArcadeHeader from '../arcade/ArcadeHeader.jsx'
import { ARCADE_TEXT } from '../arcade/text.js'
import { useLanguage } from '../arcade/preferences.js'
import CatalogTile from './CatalogTile.jsx'
import {
  DISCIPLINE_DESCRIPTIONS, DISCIPLINE_LABELS, DISCIPLINES, DISCOVERY,
  disciplineCounts, entriesForDiscipline, linkedModesForDiscipline,
} from './learningCatalog.js'
import { formatDigits } from '../utils/mathHeroText.js'
import './subject-page.css'

const SUBJECT_IDS = [...DISCIPLINES, DISCOVERY]

export default function SubjectPage({ theme, onToggleTheme }) {
  const { discipline } = useParams()
  const { search } = useLocation()
  const [language] = useLanguage()
  const text = ARCADE_TEXT[language]
  const valid = SUBJECT_IDS.includes(discipline)
  const id = valid ? discipline : 'discovery'
  const title = DISCIPLINE_LABELS[language][id]
  const entries = entriesForDiscipline(id)
  const linkedModes = linkedModesForDiscipline(id)
  const count = formatDigits(String(disciplineCounts()[id]), language)

  return (
    <div className="arcade subject-page" lang={language} data-subject={id}>
      <ArcadeHeader theme={theme} onToggleTheme={onToggleTheme} back={{ to: '/', label: text.subjectHomeLabel }} />
      <main id="main" className="subject-main">
        <header className={`subject-heading is-${id}`}>
          <p className="landing-eyebrow">{text.subjectPageEyebrow}</p>
          <h1>{title}</h1>
          <p>{DISCIPLINE_DESCRIPTIONS[language][id]}</p>
          <span className="subject-count" aria-live="polite">{text.activityCount(count)}</span>
        </header>
        {id === DISCOVERY && (
          <p className="subject-exploration-note" role="note">{text.discoveryNoXp}</p>
        )}
        {entries.length > 0 ? (
          <ul className="game-grid subject-game-grid" aria-label={text.activitiesFor(title)}>
            {entries.map((entry, index) => (
              <CatalogTile
                key={entry.id}
                entry={entry}
                language={language}
                text={text}
                category={entry.category}
                search={search}
                index={index}
              />
            ))}
          </ul>
        ) : (
          <p>{text.subjectComingSoon}</p>
        )}
        {linkedModes.length > 0 && (
          <section className="subject-cross-links" aria-labelledby="subject-cross-links-title">
            <h2 id="subject-cross-links-title">{text.linkedActivitiesHeading}</h2>
            <ul>
              {linkedModes.map(({ entry, mode }) => (
                <li key={`${entry.id}-${mode.id}`}>
                  <Link to={`/games/${mode.gameId}${mode.search ?? ''}`}>
                    <span>{mode.title?.[language] ?? entry.title[language]}</span>
                    <small>{entry.title[language]}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <Link className="subject-home-link" to="/">{text.subjectHomeLabel}</Link>
      </main>
      <footer className="arcade-footer"><p>{text.footer}</p></footer>
    </div>
  )
}
