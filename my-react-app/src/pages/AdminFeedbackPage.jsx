/**
 * /admin: the feedback dashboard.
 *
 * The password is checked only on the server, by the `get_feedback` function in Supabase (see
 * supabase/manual/user-feedback.sql), so the table is never readable through the public API and no password
 * is built into the website. It is kept in memory while the dashboard is open.
 *
 * Note: the server does not limit attempts, so use a long password (Supabase Auth with an admin role would be
 * stronger).
 */
import { useCallback, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../supabaseClient.js'
import { feedbackStats } from '../feedback/feedbackForm.js'
import './AdminFeedback.css'

const Stars = ({ rating }) => (
  <span className="adm-stars" role="img" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => <span key={n} aria-hidden="true" className={n <= rating ? 'is-on' : ''}>{n <= rating ? '★' : '☆'}</span>)}
  </span>
)

const formatDate = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
}

const badgeClass = (type) => (type === 'Bug Report' ? 'is-bug' : type === 'Feature Suggestion' ? 'is-feature' : 'is-general')

function Dashboard({ password, onLock, onReject }) {
  const [rows, setRows] = useState(null) // null while loading
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    setRows(null)
    try {
      const { data, error: failure } = await supabase.rpc('get_feedback', { admin_password: password })
      if (failure) throw failure
      setRows(Array.isArray(data) ? data : [])
    } catch (failure) {
      if (failure?.code === '42501') { onReject(); return }
      setRows([])
      setError('Could not load the feedback. Check your connection and that the SQL setup has been run, then try again.')
    }
  }, [password, onReject])

  useEffect(() => {
    // fetch once the dashboard opens; `load` sets its own loading and error state
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  const stats = feedbackStats(rows)
  const max = Math.max(1, ...Object.values(stats.breakdown))

  return (
    <main className="adm">
      <header className="adm-head">
        <h1>Feedback</h1>
        <div className="adm-head-actions">
          <button type="button" className="adm-btn" onClick={load} disabled={rows === null}>↻ Refresh</button>
          <button type="button" className="adm-btn is-ghost" onClick={onLock}>Lock</button>
        </div>
      </header>

      {error && <p className="adm-error" role="alert">{error}</p>}

      <section className="adm-metrics" aria-label="Summary">
        <div className="adm-metric"><span className="adm-label">Total submissions</span><strong>{stats.total}</strong></div>
        <div className="adm-metric"><span className="adm-label">Average rating</span><strong>{stats.total ? stats.average.toFixed(1) : '–'}</strong>{stats.total > 0 && <Stars rating={Math.round(stats.average)} />}</div>
        <div className="adm-metric adm-breakdown">
          <span className="adm-label">Rating breakdown</span>
          {[5, 4, 3, 2, 1].map((n) => (
            <div key={n} className="adm-bar">
              <span>{n} ★</span>
              <span className="adm-bar-track"><span className="adm-bar-fill" style={{ width: `${(stats.breakdown[n] / max) * 100}%` }} /></span>
              <span>{stats.breakdown[n]}</span>
            </div>
          ))}
        </div>
      </section>

      {rows === null ? (
        <p className="adm-empty" role="status">Loading…</p>
      ) : rows.length === 0 ? (
        !error && <p className="adm-empty">No feedback yet.</p>
      ) : (
        <ul className="adm-list">
          {rows.map((row) => (
            <li key={row.id} className="adm-card">
              <div className="adm-card-top">
                <strong className="adm-name">{row.user_name || 'Anonymous'}</strong>
                <time dateTime={row.created_at}>{formatDate(row.created_at)}</time>
              </div>
              <div className="adm-card-meta">
                <Stars rating={Number(row.rating) || 0} />
                <span className={`adm-badge ${badgeClass(row.feedback_type)}`}>{row.feedback_type}</span>
              </div>
              <p className="adm-message">{row.message}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default function AdminFeedback() {
  const [typed, setTyped] = useState('')
  const [password, setPassword] = useState('') // set once unlocked; kept in memory only
  const [rejected, setRejected] = useState(false)
  const reject = useCallback(() => { setPassword(''); setRejected(true) }, [])

  // keep this page out of search results
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  const unlock = (event) => {
    event.preventDefault()
    setRejected(false)
    setPassword(typed)
    setTyped('')
  }

  if (password) return <Dashboard password={password} onLock={() => setPassword('')} onReject={reject} />

  return (
    <main className="adm adm-lock">
      <form className="adm-lock-card" onSubmit={unlock}>
        <h1>Admin</h1>
        {!isSupabaseConfigured ? (
          <p className="adm-error" role="alert">Supabase is not configured.</p>
        ) : (
          <>
            <label>Password
              <input type="password" autoComplete="current-password" value={typed} onChange={(event) => setTyped(event.target.value)} autoFocus />
            </label>
            {rejected && <p className="adm-error" role="alert">That password was not accepted.</p>}
            <button type="submit" className="adm-btn is-primary" disabled={!typed}>Unlock</button>
          </>
        )}
      </form>
    </main>
  )
}
