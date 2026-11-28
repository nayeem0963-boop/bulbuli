const FREQUENCIES = {
  chime: [660, 880], pop: [420], fanfare: [523, 659, 784], buzzer: [180],
  kick: [100], snare: [320], hat: [1050], tone: [560],
}
let audioContext = null
let suspendTimer = null

/** Tiny, optional Web Audio sounds. Every failure path is silent and non-fatal. */
export function playToySound(kind = 'pop') {
  try {
    if (window.localStorage.getItem('bulbuli_muted') === 'true') return
    const AudioContext = window.AudioContext ?? window.webkitAudioContext
    if (!AudioContext) return
    audioContext ??= new AudioContext()
    if (audioContext.state === 'closed') audioContext = new AudioContext()
    const context = audioContext
    if (context.state === 'suspended') context.resume().catch(() => {})
    const notes = FREQUENCIES[kind] ?? FREQUENCIES.pop
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const start = context.currentTime + index * 0.09
      oscillator.type = kind === 'kick' || kind === 'buzzer' ? 'triangle' : 'sine'
      oscillator.frequency.setValueAtTime(frequency, start)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + (kind === 'hat' ? 0.055 : 0.17))
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + 0.19)
    })
    window.clearTimeout(suspendTimer)
    suspendTimer = window.setTimeout(() => context.suspend().catch(() => {}), 1200)
  } catch { /* sound is an enhancement; muted, locked or unavailable audio stays silent */ }
}
