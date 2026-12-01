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

const FEMALE = /female|woman|girl|zira|aria|jenny|samantha|karen|victoria|susan|hazel|libby|sonia|natasha|catherine|tessa|moira|fiona|allison|ava\b|serena|nicky|tanishaa|nabanita|google us english|siri/i
const MALE = /\bmale\b|\bman\b|david|mark|james|daniel|george|alex\b|fred|bashir|pradeep|guy|ryan|thomas|oliver/i

/**
 * Mochi's voice: the best female voice this device has for the language. Browsers don't say a voice's
 * gender, so this goes by the voice's name (and avoids names that are clearly male). If none is found it
 * falls back to any voice for the language, and the pitch is kept a little high so she still sounds like Mochi.
 */
export function mochiVoice(language) {
  const voices = globalThis.window?.speechSynthesis?.getVoices?.() ?? []
  const forLanguage = voices.filter((voice) => voice.lang.toLowerCase().replace('_', '-').startsWith(language))
  const score = (voice) => (FEMALE.test(voice.name) ? 4 : 0) + (MALE.test(voice.name) && !/female/i.test(voice.name) ? -4 : 0) + (voice.localService ? 1 : 0)
  return [...forLanguage].sort((a, b) => score(b) - score(a))[0]
}

export const MOCHI_PITCH = 1.2

/** Say a line aloud. Returns how long (ms) Mochi should keep talking. */
export function speakAsMochi(text, language, { silent = false } = {}) {
  const duration = 900 + text.length * 70
  if (silent) return duration
  const synth = globalThis.window?.speechSynthesis
  const Utterance = globalThis.window?.SpeechSynthesisUtterance
  if (!synth || !Utterance) return duration
  const utterance = new Utterance(text)
  const voice = mochiVoice(language)
  if (voice) utterance.voice = voice
  utterance.lang = voice?.lang ?? (language === 'bn' ? 'bn-BD' : 'en-US')
  utterance.pitch = MOCHI_PITCH
  utterance.rate = 0.95
  synth.cancel()
  synth.speak(utterance)
  return duration
}
