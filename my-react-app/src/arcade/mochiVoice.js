/* Mochi's lines and voice. Speech uses the browser's own voices; nothing is downloaded. */
export const MOCHI_LINES = {
  en: [
    'Hi! I’m Mochi!',
    'Want to count apples with me?',
    'Let’s learn something new today!',
    'You are doing great!',
    'Tap a game and let’s play!',
  ],
  bn: [
    'হাই! আমি মোচি!',
    'আমার সঙ্গে আপেল গুনবে?',
    'চলো আজ নতুন কিছু শিখি!',
    'তুমি দারুণ করছ!',
    'একটি খেলা বেছে নাও, চলো খেলি!',
  ],
}

/** Say a line aloud. Returns how long (ms) Mochi should keep talking. */
export function speakAsMochi(text, language, { silent = false } = {}) {
  const duration = 900 + text.length * 70
  if (silent) return duration
  const synth = globalThis.window?.speechSynthesis
  const Utterance = globalThis.window?.SpeechSynthesisUtterance
  if (!synth || !Utterance) return duration
  const utterance = new Utterance(text)
  const voice = synth.getVoices().find((entry) => entry.lang.toLowerCase().startsWith(language))
  if (voice) utterance.voice = voice
  utterance.lang = language === 'bn' ? 'bn-BD' : 'en-US'
  utterance.pitch = 1.45
  utterance.rate = 0.95
  synth.cancel()
  synth.speak(utterance)
  return duration
}
