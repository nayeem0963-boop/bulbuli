import { Link } from 'react-router-dom'
import { useSubjectProgress } from './useSubjectProgress.js'
import { formatDigits } from '../utils/mathHeroText.js'
import CatalogTile from './CatalogTile.jsx'
import { groupCatalogEntries, subjectProgressSnapshot, subjectStartPath } from './subjectDashboardData.js'

export default function SubjectDashboard({ discipline, entries, playerId, language, text, search }) {
  const { games, mathHeroProgress } = useSubjectProgress(playerId)
  const copy = text.subjectDashboard
  const groups = groupCatalogEntries(discipline, entries)
  const progress = subjectProgressSnapshot(discipline, games, mathHeroProgress)
  const startPath = subjectStartPath(discipline)
  const actionLabel = progress.continue ? copy.continue : copy.start

  return (
    <div className="subject-dashboard">
      <section className={`subject-learning-start is-${discipline}`} aria-labelledby="subject-start-title">
        <div>
          <p className="subject-section-kicker">{progress.continue ? copy.continue : copy.start}</p>
          <h2 id="subject-start-title">{actionLabel}</h2>
          {progress.kind === 'math-hero-run' && <p>{copy.mathRun(formatDigits(progress.level, language), formatDigits(progress.questionNumber, language))}</p>}
          {progress.kind === 'key-quest' && (
            <div className="subject-progress-details">
              <p>{copy.keyQuestLessons(formatDigits(progress.completedLessons, language), formatDigits(progress.totalLessons, language))}</p>
              {progress.bestWpm > 0 && <p>{copy.keyQuestWpm(formatDigits(progress.bestWpm, language))}</p>}
            </div>
          )}
        </div>
        <Link className="subject-start-button" to={progress.continue && discipline === 'math' ? '/games/math-hero' : startPath}>
          {actionLabel}<span aria-hidden="true"> →</span>
        </Link>
      </section>

      {progress.continue && <p className="subject-progress-label">{copy.progress}</p>}

      <div className="subject-groups">
        {groups.map((group) => (
          <section className={`subject-group is-${discipline}`} key={group.id} data-subject-group={group.id} aria-labelledby={`subject-group-${group.id}`}>
            <header className="subject-group-heading">
              <div>
                <h2 id={`subject-group-${group.id}`}>{copy.group[group.id]}</h2>
                {copy.groupHint[group.id] && <p>{copy.groupHint[group.id]}</p>}
              </div>
              {group.id === 'structured-typing' && <span className="subject-primary-badge">{copy.primary}</span>}
            </header>
            <ul className="game-grid subject-game-grid" aria-label={text.activitiesFor(copy.group[group.id])}>
              {group.entries.map((entry, index) => (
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
            {group.id === 'apply' && (
              <Link className="subject-mode-link" to="/games/bouncy-hop?track=count">{copy.multiplication}<span aria-hidden="true"> →</span></Link>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
