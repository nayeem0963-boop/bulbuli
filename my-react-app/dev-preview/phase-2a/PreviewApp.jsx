/**
 * The dev-preview page (design 1.6): preview chrome around the Phase 2A games. DEVELOPMENT ONLY.
 * See main.jsx for what the preview adapter guarantees.
 */
import { useEffect, useMemo, useState } from 'react'
import { useLearningSnapshot } from '../../src/learning/store/learningStore.js'
import SkyScienceGame from '../../src/games/sky-science/index.jsx'
import WorldExplorerGame from '../../src/games/world-explorer/index.jsx'

export default function PreviewApp({ adapter, items, isReviewed, report, onStepShown, onWorldQa }) {
  const [language, setLanguage] = useState('en')
  const [theme, setTheme] = useState(() => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  const [tab, setTab] = useState('sky')
  const snapshot = useLearningSnapshot(adapter.store)
  const awards = useMemo(() => adapter.wouldBeAwards(), [snapshot.version]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.documentElement.lang = language }, [language])

  return (
    <div className="app-shell pv" data-theme={theme}>
      <div className="pv-bar" role="banner">
        <strong>Phase 2A preview</strong>
        <span className="pv-warn">Development only · unreviewed content · no real XP</span>
        <span className="pv-spacer" />
        <button type="button" onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}>{language === 'en' ? 'বাংলা' : 'English'}</button>
        <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀️ Light' : '🌙 Dark'}</button>
        <button type="button" onClick={async () => { await adapter.resetPreviewData(); window.location.reload() }}>Reset preview data</button>
      </div>
      <nav className="pv-tabs" aria-label="Preview games">
        <button type="button" aria-pressed={tab === 'sky'} onClick={() => setTab('sky')}>Sky Science Explorer</button>
        <button type="button" aria-pressed={tab === 'world'} onClick={() => setTab('world')} data-tab="world">World Explorer 3D</button>
      </nav>
      <main className="pv-main">
        {tab === 'sky' && (
          <SkyScienceGame
            language={language}
            items={items}
            isReviewed={isReviewed}
            dark={theme === 'dark'}
            preview
            onStepShown={onStepShown}
          />
        )}
        {tab === 'world' && (
          <WorldExplorerGame
            language={language}
            items={items}
            isReviewed={isReviewed}
            dark={theme === 'dark'}
            onQa={onWorldQa}
          />
        )}
      </main>
      <aside className="pv-side" aria-label="Preview diagnostics">
        <h2>Content release gate</h2>
        <p data-testid="pv-report">{report.total} items · awaiting science review {report.awaitingAccuracyReview} · awaiting Bangla review {report.awaitingBanglaReview} · approved {report.approved}</p>
        <h2>XP a live game would send</h2>
        <p className="pv-note">Recorded here only. Nothing is sent anywhere. Preview total: {snapshot.learningXp ?? 0} XP</p>
        <ol data-testid="pv-awards">{awards.map((a) => <li key={a.roundKey}>{a.gameId}: +{a.amount} XP</li>)}</ol>
      </aside>
    </div>
  )
}
