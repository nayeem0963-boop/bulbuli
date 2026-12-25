import { useEffect, useId, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import './parent-gate.css'

const PROFILE_KEY = 'bulbuli.explorer-profile.v1'
const BADGES = ['🌟', '🧠', '🎨', '🚀']

function readProfile() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? 'null')
    return {
      name: typeof saved?.name === 'string' ? saved.name.slice(0, 24) : '',
      badge: BADGES.includes(saved?.badge) ? saved.badge : BADGES[0],
    }
  } catch {
    return { name: '', badge: BADGES[0] }
  }
}

const bnDigits = (value) => String(value).replace(/\d/g, (digit) => '০১২৩৪৫৬৭৮৯'[digit])

/** Two numbers whose product a young child is unlikely to work out. */
function newSum() {
  const pick = () => 6 + Math.floor(Math.random() * 7) // 6 to 12
  return [pick(), pick()]
}

/** A friendly adult-check before opening the existing account sign-in flow. */
export default function GrownUpGateButton({ language = 'en', reason = 'header', className, children }) {
  const { openAuthModal } = useAuth()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState('math')
  const [answer, setAnswer] = useState('')
  const [[first, second], setSum] = useState(newSum)
  const [error, setError] = useState('')
  const [profile, setProfile] = useState(readProfile)
  const titleId = useId()
  const bn = language === 'bn'

  useEffect(() => {
    if (!open) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open])

  const submitMath = (event) => {
    event.preventDefault()
    if (Number(answer.replace(/[০-৯]/g, (digit) => '০১২৩৪৫৬৭৮৯'.indexOf(digit))) !== first * second) {
      setSum(newSum())
      setAnswer('')
      setError(bn ? 'উত্তরটি আবার চেষ্টা করো।' : 'Try that answer once more.')
      return
    }
    setError('')
    setStep('profile')
  }

  const continueToSignIn = () => {
    try { window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)) } catch { /* keep sign-in available when storage is blocked */ }
    setOpen(false)
    setStep('math')
    setAnswer('')
    openAuthModal({ reason })
  }

  return (
    <>
      <button type="button" className={className} onClick={() => { setOpen(true); setSum(newSum()); setAnswer(''); setError(''); setProfile(readProfile()) }}>
        {children}
      </button>
      {open && (
        <div className="grown-up-gate-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false) }}>
          <section className="grown-up-gate" role="dialog" aria-modal="true" aria-labelledby={titleId} lang={language}>
            <button className="grown-up-gate-close" type="button" onClick={() => setOpen(false)} aria-label={bn ? 'বন্ধ করো' : 'Close'}>×</button>
            <p className="grown-up-gate-kicker">{bn ? 'অভিভাবকের জন্য' : 'Grown-up corner'}</p>
            <h2 id={titleId}>{step === 'math' ? (bn ? 'একটি ছোট্ট হিসাব' : 'A quick grown-up check') : (bn ? 'এক্সপ্লোরার সাজাও' : 'Set up your explorer')}</h2>
            {step === 'math' ? (
              <form onSubmit={submitMath}>
                <label htmlFor={`${titleId}-answer`}>{bn ? `${bnDigits(first)} × ${bnDigits(second)} কত?` : `What is ${first} × ${second}?`}</label>
                <input id={`${titleId}-answer`} autoFocus inputMode="numeric" value={answer} onChange={(event) => setAnswer(event.target.value)} aria-describedby={`${titleId}-error`} />
                {error && <p className="grown-up-gate-error" id={`${titleId}-error`} role="alert">{error}</p>}
                <button className="grown-up-gate-primary" type="submit">{bn ? 'পরের ধাপ' : 'Continue'}</button>
              </form>
            ) : (
              <div className="grown-up-gate-profile">
                <p>{bn ? 'নাম আর ব্যাজ ঐচ্ছিক। XP অ্যাকাউন্টে সেভ করতে সাইন ইন চালিয়ে যাও।' : 'Name and badge are optional. Continue to sign in and save XP to your account.'}</p>
                <label htmlFor={`${titleId}-name`}>{bn ? 'এক্সপ্লোরারের নাম' : 'Explorer name'}</label>
                <input id={`${titleId}-name`} maxLength={24} value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} placeholder={bn ? 'নাম লিখো' : 'Choose a name'} />
                <label htmlFor={`${titleId}-badge`}>{bn ? 'ব্যাজ' : 'Badge'}</label>
                <select id={`${titleId}-badge`} value={profile.badge} onChange={(event) => setProfile((current) => ({ ...current, badge: event.target.value }))}>
                  {BADGES.map((badge) => <option key={badge} value={badge}>{badge}</option>)}
                </select>
                <button className="grown-up-gate-primary" type="button" onClick={continueToSignIn}>{bn ? 'XP সেভ করতে সাইন ইন' : 'Continue to save XP'}</button>
              </div>
            )}
            <small>{bn ? 'এটি একটি বন্ধুত্বপূর্ণ অভিভাবক ধাপ; অ্যাকাউন্ট সাইন-ইন আলাদা করে যাচাই হবে।' : 'This is a friendly grown-up step; account sign-in is verified separately.'}</small>
          </section>
        </div>
      )}
    </>
  )
}
