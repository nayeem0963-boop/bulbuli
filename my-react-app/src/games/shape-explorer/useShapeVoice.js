import { useCallback, useEffect, useRef, useState } from 'react'
import { useMuted } from '../../arcade/preferences.js'
import { mochiVoice, MOCHI_PITCH } from '../../arcade/mochiVoice.js'

// The same on/off choice the lessons use, so a child sets it once.
const AUTO_KEY = 'bulbuli-lesson-audio-feedback'
const readAuto = () => { try { return globalThis.localStorage?.getItem(AUTO_KEY) !== 'off' } catch { return true } }
const saveAuto = (on) => { try { globalThis.localStorage?.setItem(AUTO_KEY, on ? 'on' : 'off') } catch { /* private mode */ } }

/**
 * Mochi's voice for a game: `listen(text)` always speaks (the Listen button); `say(text)` speaks only when
 * audio is on and the site is not muted (automatic instructions and feedback).
 */
export function useShapeVoice(language) {
  const { muted } = useMuted()
  const [auto, setAuto] = useState(readAuto)
  const [speaking, setSpeaking] = useState(false)
  const [noVoice, setNoVoice] = useState(false)
  const timer = useRef(0)

  const stop = useCallback(() => {
    globalThis.window?.speechSynthesis?.cancel()
    clearTimeout(timer.current)
    setSpeaking(false)
  }, [])

  const listen = useCallback((text) => {
    const synth = globalThis.window?.speechSynthesis
    const Utterance = globalThis.window?.SpeechSynthesisUtterance
    clearTimeout(timer.current)
    if (!synth || !Utterance || !text) { setNoVoice(true); return }
    setNoVoice(false)
    const utterance = new Utterance(text)
    const voice = mochiVoice(language)
    if (voice) utterance.voice = voice
    utterance.lang = voice?.lang ?? (language === 'bn' ? 'bn-BD' : 'en-US')
    utterance.rate = 0.9
    utterance.pitch = MOCHI_PITCH
    const done = () => { clearTimeout(timer.current); setSpeaking(false) }
    utterance.onend = done
    utterance.onerror = done
    synth.cancel()
    synth.speak(utterance)
    setSpeaking(true)
    timer.current = setTimeout(() => setSpeaking(false), 1500 + text.length * 90) // if the voice never reports the end
  }, [language])

  const say = useCallback((text) => { if (auto && !muted) listen(text) }, [auto, muted, listen])
  const toggleAuto = useCallback(() => {
    setAuto((value) => { saveAuto(!value); return !value })
    stop()
  }, [stop])

  useEffect(() => () => { clearTimeout(timer.current); globalThis.window?.speechSynthesis?.cancel() }, [])

  return { speaking, noVoice, auto, toggleAuto, listen, say, stop }
}
