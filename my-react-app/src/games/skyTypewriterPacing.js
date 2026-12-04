import { SKY_TYPEWRITER_CONFIG } from './skyTypewriterConfig.js'

/**
 * Adaptive pacing for Sky Typewriter, with no React or three.js in it (tested in skyTypewriterPacing.test.js).
 *
 * It replaces "faster every 100 points" with a pace that follows the player:
 *   1. every finished word gives a typing-speed sample (WPM); the last few make the rolling WPM,
 *   2. a pace (WPM) eases towards that rolling WPM: down quickly when the player struggles or goes quiet,
 *      up slowly when they type steadily and accurately (35+ WPM keeps the game a little ahead),
 *   3. word speed and the gap between spawns come from the pace, and "relief" (falling behind, crowded sky,
 *      a recent miss) widens the gap by up to 25% and eases speed by up to 20%, so words never pile up for good.
 *
 * WordSpawner owns one pacer per run, ticks it every frame (while playing only, so pauses count for nothing)
 * and reads speed / spawnInterval from it.
 */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const ease = (rate, dt) => 1 - Math.exp(-rate * dt) // frame-rate independent smoothing factor

/** Words per minute for `letters` typed in `seconds` (the usual 5 letters = 1 word). */
export const wpmOf = (letters, seconds) => (letters / 5) / (Math.max(seconds, 1e-3) / 60)

/** The pacing settings for a mode: Challenge uses them as they are, Free Practice lays a Relaxed / Normal profile over them. */
export function pacingFor(mode = 'challenge', practiceSpeed = SKY_TYPEWRITER_CONFIG.practice.defaultSpeed) {
  if (mode !== 'practice') return SKY_TYPEWRITER_CONFIG.pacing
  const profile = SKY_TYPEWRITER_CONFIG.practice.speeds[practiceSpeed] ?? SKY_TYPEWRITER_CONFIG.practice.speeds[SKY_TYPEWRITER_CONFIG.practice.defaultSpeed]
  return { ...SKY_TYPEWRITER_CONFIG.pacing, ...profile }
}

export function createPacer(config = SKY_TYPEWRITER_CONFIG.pacing, feathers = SKY_TYPEWRITER_CONFIG.feathers) {
  let p = config // `configure` swaps it (the Relaxed / Normal toggle in Free Practice)
  let clock = 0
  let paceWpm = p.startWpm
  let relief = 0
  let lastCompletionAt = 0
  let lastActivityAt = 0
  let idle = 0 // seconds with a word on screen and no key pressed
  let invulnerableUntil = -Infinity
  let accuracy = 100
  let samples = [] // WPM of the last finished words, oldest first

  /** Mean of the recent samples; null until there are enough to trust. */
  const rollingWpm = () => (samples.length >= p.minSamples
    ? samples.reduce((sum, value) => sum + value, 0) / samples.length
    : null)

  function targetWpm() {
    const rolling = rollingWpm()
    let target = rolling ?? p.startWpm
    // a quiet player lowers the pressure: fade towards the slowest pace
    const quiet = clamp(1 - (idle - p.idleGraceSeconds) / p.idleFadeSeconds, 0, 1)
    target = p.minWpm + (target - p.minWpm) * quiet
    // steady, accurate, fast typing is rewarded: the game stays a little ahead of them
    if (rolling !== null && rolling >= p.rampFromWpm && accuracy >= p.rampAccuracy && quiet === 1) {
      target = rolling * p.rampStretch
    }
    return clamp(target, p.minWpm, p.maxWpm)
  }

  function speedOf(pace, reliefAmount) {
    const { perWpm, min, max } = p.speed
    return clamp(pace * perWpm, min, max) * (p.speedScale ?? 1) * (1 - p.relief.speedEase * reliefAmount)
  }

  const referenceSpeed = speedOf(config.startWpm, 0) // the scenery factor is measured against the speed this pacer started at

  return {
    /** Seconds of active play so far. */
    get clock() { return clock },

    /**
     * Advances the pace by `dt` seconds. `crowd`: words on screen that are not finished; `hasWord`: any of those at all;
     * `accuracyPercent`: the run's accuracy.
     */
    tick(dt, { crowd = 0, hasWord = false, accuracyPercent = 100 } = {}) {
      const step = Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 0
      clock += step
      accuracy = accuracyPercent
      idle = hasWord ? idle + step : 0

      const target = targetWpm()
      paceWpm += (target - paceWpm) * ease(target > paceWpm ? p.easeUp : p.easeDown, step)

      const rolling = rollingWpm()
      const behind = rolling !== null && rolling < paceWpm * p.relief.belowPaceRatio
      const wantRelief = crowd >= p.relief.crowdWords || behind || idle > p.idleGraceSeconds ? 1 : 0
      relief += (wantRelief - relief) * ease(wantRelief > relief ? p.relief.easeIn : p.relief.easeOut, step)
    },

    /** A key was pressed on a live word: the player is not idle. */
    noteActivity() {
      idle = 0
      lastActivityAt = clock
    },

    /** A word was finished: `{ length, spawnedAt }`. Time counts from when the player could first have started on it. */
    recordWord({ length, spawnedAt = 0 }) {
      const start = Math.max(lastCompletionAt, spawnedAt)
      const seconds = Math.max(0.4, clock - start)
      samples.push(clamp(wpmOf(length, seconds), 0, p.maxWpm * 1.5))
      if (samples.length > p.windowWords) samples = samples.slice(-p.windowWords)
      lastCompletionAt = clock
      lastActivityAt = clock
      idle = 0
    },

    /**
     * A word reached the danger zone. Returns true when the miss is free because the recovery window after a lost
     * feather is still open. `warmUp` misses never open a window (they cost nothing anyway). Also eases the game off.
     */
    takeMiss({ warmUp = false } = {}) {
      relief = 1
      paceWpm = Math.max(p.minWpm, paceWpm * p.relief.missPaceDrop)
      if (warmUp) return false
      if (clock < invulnerableUntil) return true
      invulnerableUntil = clock + feathers.recoverySeconds
      return false
    },

    /** True while misses are free after a lost feather. */
    get invulnerable() { return clock < invulnerableUntil },

    /** Switches to another pacing profile mid-run (Free Practice: Relaxed / Normal). The pace then eases to it. */
    configure(next) {
      p = next
      paceWpm = clamp(paceWpm, p.minWpm, p.maxWpm)
    },

    /** What the spawner needs this frame. */
    get speed() { return speedOf(paceWpm, relief) },
    get spawnInterval() {
      const { avgLetters, load, minSeconds, maxSeconds } = p.spawn
      const lettersPerSecond = (paceWpm * 5) / 60
      const base = clamp(avgLetters / lettersPerSecond / load, minSeconds, maxSeconds)
      return base * (p.spawnScale ?? 1) * (1 + p.relief.spawnWiden * relief)
    },
    get paceWpm() { return paceWpm },
    get rollingWpm() { return rollingWpm() },
    get relief() { return relief },
    get lastActivityAt() { return lastActivityAt },

    /** Words shorter than this are not offered until the pace has built up (beginners keep short words). */
    maxMinWordLength(levelMinLength) {
      let cap = Infinity
      for (const rule of p.wordLengthCaps) {
        if (paceWpm < rule.belowWpm) { cap = rule.maxMinLength; break }
      }
      return Math.min(levelMinLength, cap)
    },

    /** How fast the sky behind the words should scroll, as a multiple of its base speed. */
    get sceneryFactor() {
      const { minFactor, maxFactor } = p.scenery
      return clamp(speedOf(paceWpm, relief) / referenceSpeed, minFactor, maxFactor)
    },
  }
}
