import { mochiVoice, MOCHI_PITCH } from '../../arcade/mochiVoice.js'

export function speakCounting(text, language, unavailable) {
  const synth = globalThis.window?.speechSynthesis
  const Utterance = globalThis.window?.SpeechSynthesisUtterance
  if (!synth || !Utterance) {
    unavailable()
    return
  }
  const utterance = new Utterance(text)
  const voice = mochiVoice(language)
  if (voice) utterance.voice = voice
  utterance.lang = voice?.lang ?? (language === 'bn' ? 'bn-BD' : 'en-US')
  utterance.rate = .9
  utterance.pitch = MOCHI_PITCH
  utterance.onerror = (event) => {
    if (!['canceled', 'interrupted'].includes(event.error)) unavailable()
  }
  synth.cancel()
  synth.speak(utterance)
}
