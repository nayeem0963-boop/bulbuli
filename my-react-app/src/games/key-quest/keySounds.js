import { useCallback, useEffect, useRef } from 'react'

/**
 * Tiny synthesised sounds for Key Quest (Web Audio API, no audio files): a soft key click, a two-note chime when a
 * word is cleared, a gentle low "bloop" for a typo (never harsh), a rising arpeggio for a streak milestone and a short
 * fanfare when a round ends. Everything is quiet, and nothing plays while the player's sound toggle is off.
 * A recipe is a list of notes: [start offset (s), frequency (Hz), length (s), peak gain, wave, optional end frequency].
 */
export const KEY_SOUND_RECIPES = {
  key: [[0, 900, 0.035, 0.03, 'triangle', 560]],
  word: [[0, 660, 0.14, 0.055, 'sine'], [0.07, 880, 0.2, 0.055, 'sine']],
  typo: [[0, 210, 0.17, 0.05, 'sine', 150]],
  milestone: [[0, 523, 0.12, 0.05, 'triangle'], [0.08, 659, 0.12, 0.05, 'triangle'], [0.16, 784, 0.22, 0.055, 'triangle']],
  done: [[0, 660, 0.14, 0.055, 'sine'], [0.1, 880, 0.14, 0.055, 'sine'], [0.2, 1047, 0.3, 0.055, 'sine']],
}

export const keySoundKinds = () => Object.keys(KEY_SOUND_RECIPES)

/** Schedules one recipe on an AudioContext-like object. Returns how many notes were scheduled. */
export function playRecipe(audio, kind) {
  const notes = KEY_SOUND_RECIPES[kind]
  if (!notes) return 0
  const start = audio.currentTime
  for (const [offset, frequency, length, peak, wave, endFrequency] of notes) {
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = wave
    oscillator.frequency.setValueAtTime(frequency, start + offset)
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + offset + length)
    gain.gain.setValueAtTime(peak, start + offset)
    gain.gain.exponentialRampToValueAtTime(0.001, start + offset + length)
    oscillator.connect(gain)
    gain.connect(audio.destination)
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
    oscillator.start(start + offset)
    oscillator.stop(start + offset + length + 0.02)
  }
  return notes.length
}

/** Returns play(kind). `muted` is the player's sound toggle: when it is on, play() does nothing. */
export function useKeySounds(muted) {
  const audioRef = useRef(null)
  useEffect(() => () => {
    if (audioRef.current) audioRef.current.close().catch(() => {})
  }, [])

  return useCallback((kind) => {
    if (muted) return
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    try {
      const audio = audioRef.current ?? new AudioContext()
      audioRef.current = audio
      if (audio.state === 'suspended') audio.resume().catch(() => {})
      playRecipe(audio, kind)
    } catch {
      // Sound is a bonus; the game works the same without it.
    }
  }, [muted])
}
