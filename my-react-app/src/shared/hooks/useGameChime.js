import { useCallback, useEffect, useRef } from 'react'

export function useGameChime(muted) {
  const audioRef = useRef(null)
  useEffect(() => () => {
    if (audioRef.current) audioRef.current.close().catch((error) => console.warn('Unable to close game audio.', error))
  }, [])

  return useCallback((kind) => {
    if (muted) return
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    try {
      const audio = audioRef.current ?? new AudioContext()
      audioRef.current = audio
      if (audio.state === 'suspended') audio.resume().catch((error) => console.warn('Unable to resume game audio.', error))
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = kind === 'wrong' ? 240 : kind === 'complete' ? 660 : 520
      if (kind === 'complete') oscillator.frequency.setValueAtTime(880, audio.currentTime + 0.08)
      gain.gain.setValueAtTime(0.06, audio.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.16)
      oscillator.connect(gain)
      gain.connect(audio.destination)
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
      oscillator.start()
      oscillator.stop(audio.currentTime + 0.16)
    } catch (error) {
      console.warn('Unable to play game audio.', error)
    }
  }, [muted])
}
