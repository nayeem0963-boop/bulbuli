/**
 * /admin: the feedback dashboard.
 *
 * Sign-in is a named Supabase account plus an authenticator code (MFA). The server function
 * `get_feedback_admin` returns rows only to an account listed as an administrator whose session passed
 * the second step; this page decides nothing by itself. No shared password exists here.
 */
import { useCallback, useEffect, useState } from 'react'
import { createIsolatedClient, isSupabaseConfigured } from '../supabaseClient.js'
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

function Dashboard({ client, onLock, onReject }) {
  const [rows, setRows] = useState(null) // null while loading
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    setRows(null)
    try {
      const { data, error: failure } = await client.rpc('get_feedback_admin')
      if (failure) throw failure
      setRows(Array.isArray(data) ? data : [])
    } catch (failure) {
      if (failure?.code === '42501') { onReject(); return }
      setRows([])
      setError(failure?.code === 'PGRST202'
        ? 'Administrator access is not set up in the database yet. Read feedback in the Supabase dashboard.'
        : 'Could not load the feedback. Check your connection, then try again.')
    }
  }, [client, onReject])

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

/** Email and password, then an authenticator code. Enrols the authenticator the first time. */
function SignIn({ rejected, onUnlock }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [factor, setFactor] = useState(null) // { id, qr, secret } once the password was accepted
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  const run = async (event, step) => {
    event.preventDefault()
    setBusy(true)
    setProblem('')
    try { await step() } catch (failure) { setProblem(failure?.message || 'Sign-in failed.') }
    setBusy(false)
  }
  const must = ({ data, error }) => { if (error) throw error; return data }

  const signIn = async () => {
    const client = await createIsolatedClient()
    must(await client.auth.signInWithPassword({ email, password }))
    setPassword('')
    const factors = must(await client.auth.mfa.listFactors())
    const verified = factors.totp.find((item) => item.status === 'verified')
    if (verified) { setFactor({ client, id: verified.id }); return }
    for (const stale of factors.all.filter((item) => item.status !== 'verified')) {
      must(await client.auth.mfa.unenroll({ factorId: stale.id }))
    }
    const enrolled = must(await client.auth.mfa.enroll({ factorType: 'totp' }))
    setFactor({ client, id: enrolled.id, qr: enrolled.totp.qr_code, secret: enrolled.totp.secret })
  }
  const verify = async () => {
    must(await factor.client.auth.mfa.challengeAndVerify({ factorId: factor.id, code: code.trim() }))
    onUnlock(factor.client)
  }

  return (
    <main className="adm adm-lock">
      <form className="adm-lock-card" onSubmit={(event) => run(event, factor ? verify : signIn)}>
        <h1>Admin</h1>
        {!isSupabaseConfigured ? (
          <p className="adm-error" role="alert">Supabase is not configured.</p>
        ) : factor ? (
          <>
            {factor.qr && (
              <>
                <p>Scan this with an authenticator app, then enter the code.</p>
                <img src={factor.qr} alt="Authenticator setup QR code" width="180" height="180" />
                <p><code>{factor.secret}</code></p>
              </>
            )}
            <label>6-digit code
              <input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value)} autoFocus />
            </label>
            {problem && <p className="adm-error" role="alert">{problem}</p>}
            <button type="submit" className="adm-btn is-primary" disabled={busy || code.trim().length !== 6}>Unlock</button>
          </>
        ) : (
          <>
            <label>Email
              <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} autoFocus />
            </label>
            <label>Password
              <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            {rejected && <p className="adm-error" role="alert">That account is not an administrator.</p>}
            {problem && <p className="adm-error" role="alert">{problem}</p>}
            <button type="submit" className="adm-btn is-primary" disabled={busy || !email || !password}>Continue</button>
          </>
        )}
      </form>
    </main>
  )
}

export default function AdminFeedback() {
  const [client, setClient] = useState(null) // signed in with the second factor
  const [rejected, setRejected] = useState(false)
  const lock = useCallback(() => setClient(null), [])
  // ending the session on the server too, when locked or when the page is left
  useEffect(() => () => { client?.auth.signOut({ scope: 'local' }) }, [client])
  const reject = useCallback(() => { setRejected(true); lock() }, [lock])

  // keep this page out of search results
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  if (client) return <Dashboard client={client} onLock={lock} onReject={reject} />
  return <SignIn rejected={rejected} onUnlock={(next) => { setRejected(false); setClient(() => next) }} />
}
