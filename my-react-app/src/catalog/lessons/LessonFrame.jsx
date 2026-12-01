import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { MathJourneyContext } from '../mathJourney.js'
import { Link, useLocation } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { LessonActionsContext } from './lessonActionsContext.js'
import { MochiArt } from '../../avatars/BirdArt.jsx'
import { useLanguage, useMuted } from '../../arcade/preferences.js'
import { mochiVoice, MOCHI_PITCH } from '../../arcade/mochiVoice.js'
import './lesson-frame.css'

/* Renders its children into the pinned action bar. Pair a submit button with its form via the `form` attribute. */
export function LessonAction({ children }) {
  const node = useContext(LessonActionsContext)
  return node ? createPortal(children, node) : null
}

const AUDIO_TEXT = {
  en: { listen: 'Tap to listen', stop: 'Stop', feedbackOn: 'Audio feedback: on', feedbackOff: 'Audio feedback: off', unavailable: 'A voice for this language may be unavailable on this device. You can still read the text.' },
  bn: { listen: 'শুনতে টোকা দাও', stop: 'থামাও', feedbackOn: 'অডিও ফিডব্যাক: চালু', feedbackOff: 'অডিও ফিডব্যাক: বন্ধ', unavailable: 'এই যন্ত্রে এই ভাষার কণ্ঠ নাও থাকতে পারে। লেখা পড়ে এগিয়ে যেতে পারো।' },
}
const FEEDBACK_KEY = 'bulbuli-lesson-audio-feedback'
const readFeedbackPref = () => { try { return globalThis.localStorage?.getItem(FEEDBACK_KEY) !== 'off' } catch { return true } }
const saveFeedbackPref = (on) => { try { globalThis.localStorage?.setItem(FEEDBACK_KEY, on ? 'on' : 'off') } catch { /* private mode */ } }

/** Speaks text with the browser's own voices. Returns false when speech isn't available. */
function speak(text, language, onEnd) {
  const synth = globalThis.window?.speechSynthesis
  const Utterance = globalThis.window?.SpeechSynthesisUtterance
  if (!synth || !Utterance || !text) return false
  const utterance = new Utterance(text)
  const voice = mochiVoice(language)
  if (voice) utterance.voice = voice
  utterance.lang = voice?.lang ?? (language === 'bn' ? 'bn-BD' : 'en-US')
  utterance.rate = 0.9
  utterance.pitch = MOCHI_PITCH
  utterance.onend = onEnd
  utterance.onerror = onEnd
  synth.cancel()
  synth.speak(utterance)
  return true
}

/** The words a student should hear for "listen": the lesson's headings, prompts and legends, not its controls or feedback. */
function readableText(root) {
  if (!root) return ''
  const skip = '.lesson-header, .lesson-actions, .lesson-celebration, [role="status"], button, label'
  const parts = []
  const areas = ['.lesson-coach-body', '.lesson-stage'].flatMap((selector) => [...root.querySelectorAll(selector)]) // the coach's words first, then the stage
  const nodes = areas.flatMap((area) => [...area.querySelectorAll('h3, h4, p, legend')])
  nodes.forEach((node) => {
    if (node.closest(skip)) return
    const text = node.textContent.replace(/\s+/g, ' ').trim()
    if (text && !parts.includes(text)) parts.push(text)
  })
  return parts.join('. ').slice(0, 900)
}

/*
 * Lesson shell. Four zones:
 *   top bar + progress track  ·  stage (the activity)  ·  coach (words + audio)  ·  action bar
 * Lessons that pass `stage` / `coach` / `actions` get the zoned layout. Lessons that
 * still pass only `children` keep their own content flow under the new top bar.
 */
export default function LessonFrame({ backTo, copy, step, children, className = '', stage, coach, actions, coachFirst = false, speaking = false, ...attributes }) {
  const { state } = useLocation()
  const { slug, record } = useContext(MathJourneyContext) ?? {}
  const [actionNode, setActionNode] = useState(null)
  const language = useLanguage() === 'bn' ? 'bn' : 'en'
  const { muted } = useMuted()
  const audio = AUDIO_TEXT[language]
  const frame = useRef(null)
  const talkTimer = useRef(0)
  const lastFeedback = useRef('')
  const [reading, setReading] = useState(false)
  const [feedbackOn, setFeedbackOn] = useState(readFeedbackPref)
  const [noVoice, setNoVoice] = useState(false)
  const talking = speaking || reading

  const say = useCallback((text) => {
    clearTimeout(talkTimer.current)
    setNoVoice(false)
    const done = () => { clearTimeout(talkTimer.current); setReading(false) }
    if (!speak(text, language, done)) { setNoVoice(true); return }
    setReading(true)
    talkTimer.current = setTimeout(() => setReading(false), 1500 + text.length * 90) // fallback if the voice never reports the end
  }, [language])
  const stopSpeaking = useCallback(() => { globalThis.window?.speechSynthesis?.cancel(); clearTimeout(talkTimer.current); setReading(false) }, [])
  const listen = () => { if (reading) stopSpeaking(); else say(readableText(frame.current)) }
  const toggleFeedback = () => { const next = !feedbackOn; setFeedbackOn(next); saveFeedbackPref(next); if (!next) stopSpeaking() }

  // Stop talking when the step changes or the lesson closes.
  useEffect(() => () => { clearTimeout(talkTimer.current); globalThis.window?.speechSynthesis?.cancel() }, [step])

  // Audio feedback: say the guided-practice feedback ("That's right…", the hint) as it appears, and the finish line at the review.
  useEffect(() => {
    lastFeedback.current = ''
    if (!feedbackOn || muted) return undefined
    if (step === 4) { const finish = setTimeout(() => say(copy.lessonComplete), 0); return () => clearTimeout(finish) }
    if (step !== 2) return undefined
    const root = frame.current
    if (!root) return undefined
    let timer = 0
    const check = () => {
      const text = [...root.querySelectorAll('[role="status"]')].map((node) => node.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ')
      if (text && text !== lastFeedback.current) say(text)
      lastFeedback.current = text
    }
    const observer = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(check, 150) })
    observer.observe(root, { childList: true, characterData: true, subtree: true })
    return () => { observer.disconnect(); clearTimeout(timer) }
  }, [step, feedbackOn, muted, say, copy])
  const completed = step === 4
  const zoned = stage !== undefined
  useEffect(() => { if (slug && record) record(slug, completed) }, [slug, record, completed])
  return (
    <section ref={frame} className={`lesson-frame ${zoned ? 'lesson-frame-zoned' : 'lesson-frame-flow'} ${className}`} aria-labelledby="lesson-title" {...attributes}>
      <header className="lesson-header">
        <div className="lesson-topbar">
          <div className="lesson-navigation">
            <Link className="lesson-back" to={backTo}>
              <span className="lesson-back-icon" aria-hidden="true">‹</span>
              <span className="lesson-back-text">{copy.map}</span>
            </Link>
            {state?.fromNumberWorld && <Link className="lesson-back" to="/math?practice=number-world"><span className="lesson-back-text">{copy.backToPractice}</span></Link>}
          </div>
          <h2 id="lesson-title">{copy.title}</h2>
          <button type="button" className="lesson-audio-toggle" aria-pressed={feedbackOn} onClick={toggleFeedback}>
            <span aria-hidden="true">{feedbackOn ? '🔊' : '🔇'}</span>
            <span className="lesson-audio-toggle-text">{feedbackOn ? audio.feedbackOn : audio.feedbackOff}</span>
          </button>
        </div>
        {step !== null && <div className="lesson-progress">
          <ol className="lesson-steps" aria-label={copy.step(step + 1)} role="list">
            {copy.stages.map((stageName, index) => (
              <li key={stageName} aria-current={step === index ? 'step' : undefined} data-done={index < step ? '' : undefined}>
                <span className="lesson-step-number" aria-hidden="true">{index < step ? '✓' : index + 1}</span>
                <span className="lesson-step-name">{stageName}</span>
              </li>
            ))}
          </ol>
          <p className="lesson-current-step" aria-hidden="true">{copy.step(step + 1)} · {copy.stages[step]}</p>
        </div>}
      </header>
      {completed && <p className="lesson-celebration" role="status"><span aria-hidden="true">★</span> {copy.lessonComplete}</p>}
      {zoned ? (
        <div className={coachFirst ? 'lesson-zones lesson-zones-banner' : 'lesson-zones'}>
          <div className="lesson-stage">{stage}</div>
          <aside className="lesson-coach">
            <MochiArt className="lesson-coach-mascot" animated speaking={talking} />
            <div className="lesson-coach-body">{coach}
    <button type="button" className="lesson-listen" onClick={listen} aria-pressed={reading}>
      <span className="lesson-listen-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /></svg>
      </span>
      <span className="lesson-listen-text">{reading ? audio.stop : audio.listen}</span>
    </button>
    {noVoice && <p className="lesson-listen-note" role="status">{audio.unavailable}</p>}</div>
          </aside>
          {actions && <div className="lesson-actions">{actions}</div>}
        </div>
      ) : (
        <LessonActionsContext.Provider value={actionNode}>
          <div className="lesson-stage lesson-flow">
            {noVoice && <p className="lesson-listen-note">{audio.unavailable}</p>}
            {children}
            <button type="button" className="lesson-listen lesson-listen-corner" onClick={listen} aria-pressed={reading}>
      <span className="lesson-listen-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /></svg>
      </span>
      <span className="lesson-listen-text">{reading ? audio.stop : audio.listen}</span>
    </button>
          </div>
          <div className="lesson-actions lesson-actions-flow" ref={setActionNode}>{actions}</div>
        </LessonActionsContext.Provider>
      )}
      {completed && <Link className="lesson-back lesson-review-back" to={backTo}>{copy.map}</Link>}
    </section>
  )
}
