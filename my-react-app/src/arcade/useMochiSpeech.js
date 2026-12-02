import { useCallback, useEffect, useRef, useState } from 'react'
import { useMuted } from './preferences.js'
import { mochiVoice, MOCHI_PITCH } from './mochiVoice.js'
import { readSpokenHelp, saveSpokenHelp } from './spokenHelp.js'

/**
 * Mochi's voice for a game or screen.
 *   listen(text)  always speaks (a Listen button)
 *   say(text)     speaks only when spoken help is on and the site is not muted (automatic instructions and feedback)
 *   auto / toggleAuto  the "spoken help" choice, shared with the lessons and the other games
 *   speaking      true while she talks (so her beak can move)
 */
export function useMochiSpeech(language) {
  const { muted } = useMuted()
  const [auto, setAuto] = useState(readSpokenHelp)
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
    const voice = mochiVoice(language)
    if (language !== 'en' && !voice) { setNoVoice(true); return } // never read Bangla in an English voice
    setNoVoice(false)
    const utterance = new Utterance(text)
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
    setAuto((value) => { saveSpokenHelp(!value); return !value })
    stop()
  }, [stop])

  useEffect(() => () => { clearTimeout(timer.current); globalThis.window?.speechSynthesis?.cancel() }, [])

  return { speaking, noVoice, auto, toggleAuto, listen, say, stop }
}
