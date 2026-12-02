// The "spoken help" on/off choice that the lessons, Shape Explorer and Adventure Run share, so a child sets it once.
export const SPOKEN_HELP_KEY = 'bulbuli-lesson-audio-feedback'

export function readSpokenHelp() {
  try { return globalThis.localStorage?.getItem(SPOKEN_HELP_KEY) !== 'off' } catch { return true }
}

export function saveSpokenHelp(on) {
  try { globalThis.localStorage?.setItem(SPOKEN_HELP_KEY, on ? 'on' : 'off') } catch { /* private mode: it just will not be remembered */ }
}
