/**
 * Site-wide feedback: a small floating "Feedback" button (bottom right) that opens a form with an optional name,
 * a 1-5 star rating, a category and a message. The answer is added to the Supabase `feedback` table
 * (supabase/manual/user-feedback.sql); the admin sees it at /admin (src/pages/AdminFeedback.jsx).
 *
 *   <FeedbackLauncher />   the button plus the modal (mounted once, in App.jsx)
 *   <FeedbackModal open onClose />  the modal on its own
 *
 * The launcher hides itself where it would be in the way (full-screen games, the admin page) and when Supabase is not configured.
 * Keys typed in the form do not reach the game behind it.
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { isSupabaseConfigured } from '../supabaseClient.js'
import { useLanguage } from '../arcade/preferences.js'
import { FEEDBACK_TYPES, MAX_MESSAGE, MAX_NAME } from '../feedback/feedbackForm.js'
import { sendFeedback } from '../feedback/sendFeedback.js'
import './FeedbackModal.css'

const THANKS_MS = 2000
const HIDDEN_ON = ['/admin', '/drive', '/game', '/login', '/auth/callback']

const TEXT = {
  en: {
    button: 'Feedback', title: 'Send feedback', close: 'Close',
    name: 'Your name (optional)', namePlaceholder: 'Anonymous',
    rating: 'Rating', star: (n) => `${n} star${n === 1 ? '' : 's'}`,
    type: 'Type', types: { General: 'General', 'Bug Report': 'Bug Report', 'Feature Suggestion': 'Feature Suggestion' },
    message: 'Your feedback', messagePlaceholder: 'Tell us what you think…',
    privacy: 'Ask a grown-up before sending. Do not share your full name, school, address or phone number.',
    send: 'Send feedback', sending: 'Sending…', cancel: 'Cancel',
    thanks: 'Thank you for your feedback! 🎉',
    errors: { rating: 'Please pick a star rating.', message: 'Please write a message.', type: 'Please choose a type.', send: 'Sorry, your feedback was not sent. Please try again.' },
  },
  bn: {
    button: 'মতামত', title: 'মতামত পাঠাও', close: 'বন্ধ করো',
    name: 'তোমার নাম (ঐচ্ছিক)', namePlaceholder: 'বেনামি',
    rating: 'রেটিং', star: (n) => `${n} তারা`,
    type: 'ধরন', types: { General: 'সাধারণ', 'Bug Report': 'সমস্যার রিপোর্ট', 'Feature Suggestion': 'নতুন ফিচারের পরামর্শ' },
    message: 'তোমার মতামত', messagePlaceholder: 'তোমার কেমন লাগছে লেখো…',
    privacy: 'পাঠানোর আগে বড়দের জিজ্ঞেস করো। পুরো নাম, স্কুল, ঠিকানা বা ফোন নম্বর দিও না।',
    send: 'মতামত পাঠাও', sending: 'পাঠানো হচ্ছে…', cancel: 'বাতিল',
    thanks: 'তোমার মতামতের জন্য ধন্যবাদ! 🎉',
    errors: { rating: 'একটি তারা রেটিং বেছে নাও।', message: 'একটি বার্তা লেখো।', type: 'একটি ধরন বেছে নাও।', send: 'দুঃখিত, মতামত পাঠানো যায়নি। আবার চেষ্টা করো।' },
  },
}

function Stars({ value, onChange, label, text }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value
  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); onChange(Math.min(5, (value || 0) + 1)) }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); onChange(Math.max(1, (value || 2) - 1)) }
  }
  return (
    <div className="fbw-stars" role="radiogroup" aria-label={label} onKeyDown={onKeyDown} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={text.star(n)}
          tabIndex={value === n || (!value && n === 1) ? 0 : -1}
          className={`fbw-star${n <= shown ? ' is-on' : ''}`}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
        >
          <span aria-hidden="true">{n <= shown ? '★' : '☆'}</span>
        </button>
      ))}
    </div>
  )
}

export default function FeedbackModal({ open, onClose, language = 'en' }) {
  const text = TEXT[language] ?? TEXT.en
  const titleId = useId()
  const card = useRef(null)
  const [name, setName] = useState('')
  const [rating, setRating] = useState(0)
  const [type, setType] = useState('General')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  // a fresh form each time it opens (reset while rendering, when `open` turns on)
  const [wasOpen, setWasOpen] = useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) {
      setName(''); setRating(0); setType('General'); setMessage(''); setError(''); setSending(false); setSent(false)
    }
  }

  useEffect(() => {
    if (!open) return undefined
    const frame = requestAnimationFrame(() => card.current?.querySelector('input')?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [open])

  // "Thank you" shows for a moment, then the modal closes by itself
  useEffect(() => {
    if (!sent) return undefined
    const timer = setTimeout(onClose, THANKS_MS)
    return () => clearTimeout(timer)
  }, [sent, onClose])

  if (!open) return null

  const submit = async (event) => {
    event.preventDefault()
    if (sending) return
    setError('')
    setSending(true)
    const result = await sendFeedback({ name, rating, type, message })
    setSending(false)
    if (result.ok) setSent(true)
    else setError(text.errors[result.error] ?? text.errors.send)
  }

  const onKeyDown = (event) => {
    event.stopPropagation() // typing here must not reach a game's key handler
    if (event.key === 'Escape') { event.preventDefault(); onClose() }
    if (event.key === 'Tab') { // keep Tab inside the dialog
      const items = [...card.current.querySelectorAll('button:not([disabled]), input, select, textarea')].filter((el) => el.tabIndex !== -1 || el.tagName !== 'BUTTON')
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
  }

  return (
    <div className="fbw-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !sending) onClose() }}>
      <section ref={card} className="fbw-card" role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKeyDown}>
        <button type="button" className="fbw-close" aria-label={text.close} onClick={onClose}>×</button>
        {sent ? (
          <p className="fbw-thanks" role="status">{text.thanks}</p>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 id={titleId} className="fbw-title">{text.title}</h2>

            <label className="fbw-field">{text.name}
              <input value={name} maxLength={MAX_NAME} placeholder={text.namePlaceholder} autoComplete="off" onChange={(event) => setName(event.target.value)} />
            </label>

            <div className="fbw-field">
              <span id={`${titleId}-rating`}>{text.rating}</span>
              <Stars value={rating} onChange={setRating} label={text.rating} text={text} />
            </div>

            <label className="fbw-field">{text.type}
              <select value={type} onChange={(event) => setType(event.target.value)}>
                {FEEDBACK_TYPES.map((option) => <option key={option} value={option}>{text.types[option]}</option>)}
              </select>
            </label>

            <label className="fbw-field">{text.message}
              <textarea value={message} maxLength={MAX_MESSAGE} rows={4} required placeholder={text.messagePlaceholder} onChange={(event) => setMessage(event.target.value)} />
            </label>
            <p className="fbw-note">{text.privacy}</p>

            {error && <p className="fbw-error" role="alert">{error}</p>}

            <div className="fbw-actions">
              <button type="button" className="fbw-btn is-ghost" onClick={onClose} disabled={sending}>{text.cancel}</button>
              <button type="submit" className="fbw-btn is-primary" disabled={sending}>{sending ? text.sending : text.send}</button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}

/** The floating button and its modal. Mount once inside the router. */
export function FeedbackLauncher() {
  const { pathname } = useLocation()
  const [language] = useLanguage()
  const [open, setOpen] = useState(false)
  const button = useRef(null)
  const text = TEXT[language] ?? TEXT.en

  const close = useCallback(() => {
    setOpen(false)
    button.current?.focus({ preventScroll: true }) // back to where the player was
  }, [])

  if (!isSupabaseConfigured || HIDDEN_ON.some((path) => pathname === path)) return null
  return (
    <>
      <button ref={button} type="button" className="fbw-fab" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span aria-hidden="true">💬</span> {text.button}
      </button>
      <FeedbackModal open={open} onClose={close} language={language} />
    </>
  )
}
