import { useId, useState } from 'react'
import { supabase } from '../supabaseClient.js'
import { CONFIRM_WORD, deleteAccount } from './accountDeletion.js'

/** Dashboard section, styled by Dashboard.css. Rendered only when account deletion is turned on. */
export default function DeleteAccount() {
  const inputId = useId()
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await deleteAccount({ client: supabase, storages: [window.localStorage, window.sessionStorage], confirm: typed })
      window.location.replace('/') // a fresh load, so nothing kept in memory is written back
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  return (
    <details className="db-delete">
      <summary>Delete my account</summary>
      <form onSubmit={submit}>
        <p>
          Grown-ups: this cannot be undone. It deletes this account and signs out, and it clears all Bulbuli
          progress saved in this browser, including progress made without signing in.
          {' '}<a href="/privacy">What is deleted and what is kept</a>
        </p>
        <label htmlFor={inputId}>Type {CONFIRM_WORD} to confirm</label>
        <div className="db-password-row">
          <input id={inputId} className="db-input" value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck="false" />
          <button type="submit" className="db-btn db-btn-danger" disabled={busy || typed !== CONFIRM_WORD}>
            {busy ? 'Deleting…' : 'Delete account'}
          </button>
        </div>
        {error && <p className="db-message db-message-error" role="alert">{error}</p>}
      </form>
    </details>
  )
}
