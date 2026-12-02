// Small sound effects made with the Web Audio API (no sound files). Nothing plays until the first tap or click.
export function createSound() {
  let ctx = null
  const context = () => {
    if (ctx) return ctx
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext
    if (!Audio) return null
    try { ctx = new Audio() } catch { ctx = null }
    return ctx
  }
  const tone = (audio, { from, to = from, start = 0, length = 0.12, type = 'sine', volume = 0.14 }) => {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    const t0 = audio.currentTime + start
    osc.type = type
    osc.frequency.setValueAtTime(from, t0)
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t0 + length)
    gain.gain.setValueAtTime(0.0001, t0)
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length)
    osc.connect(gain).connect(audio.destination)
    osc.start(t0)
    osc.stop(t0 + length + 0.02)
  }
  const SOUNDS = {
    step: (a) => tone(a, { from: 330, to: 420, length: 0.09, type: 'triangle' }),
    turn: (a) => tone(a, { from: 520, to: 460, length: 0.07, type: 'square', volume: 0.06 }),
    jump: (a) => tone(a, { from: 260, to: 700, length: 0.22, type: 'sine' }),
    bonk: (a) => tone(a, { from: 150, to: 110, length: 0.18, type: 'square', volume: 0.1 }),
    collect: (a) => { tone(a, { from: 880, length: 0.1, type: 'triangle' }); tone(a, { from: 1320, start: 0.09, length: 0.16, type: 'triangle' }) },
    fall: (a) => tone(a, { from: 520, to: 70, length: 0.6, type: 'sawtooth', volume: 0.09 }),
    win: (a) => [523, 659, 784, 1047].forEach((from, i) => tone(a, { from, start: i * 0.11, length: 0.22, type: 'triangle' })),
  }
  return {
    unlock() { const audio = context(); if (audio?.state === 'suspended') audio.resume?.() },
    play(name) {
      const audio = context()
      if (!audio || !SOUNDS[name]) return
      if (audio.state === 'suspended') audio.resume?.()
      try { SOUNDS[name](audio) } catch { /* a missing sound is not worth a crash */ }
    },
  }
}

/** Which sound a command makes, from the state it ended in. */
export function soundFor(action, after) {
  if (after.status === 'complete') return 'win'
  if (after.status === 'fallen') return 'fall'
  if (after.message === 'needsRamp') return 'bonk'
  if (after.message === 'collected') return 'collect'
  if (action === 'jump') return 'jump'
  return action === 'left' || action === 'right' ? 'turn' : 'step'
}
