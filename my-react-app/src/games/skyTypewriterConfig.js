/**
 * Every tuning number for Sky Typewriter's pacing and failure rules, in one place.
 * Change a threshold here; skyTypewriterState.js (rules) and skyTypewriterPacing.js (adaptive speed) read it.
 * Nothing here touches scoring, combo maths or XP (those stay in skyTypewriterState.js / skyTypewriterRewards.js).
 */
export const SKY_TYPEWRITER_MODES = Object.freeze({ CHALLENGE: 'challenge', PRACTICE: 'practice' })
export const PRACTICE_SPEEDS = Object.freeze({ RELAXED: 'relaxed', NORMAL: 'normal' })

export const SKY_TYPEWRITER_CONFIG = Object.freeze({
  /**
   * Free Practice: no Game Over (a missed word is just cleared), no target score, a gentler pace the player can switch
   * between Relaxed and Normal while flying. Each profile overrides `pacing` below. Challenge never reads this block.
   */
  practice: Object.freeze({
    defaultSpeed: PRACTICE_SPEEDS.RELAXED,
    speeds: Object.freeze({
      relaxed: Object.freeze({ startWpm: 16, minWpm: 10, maxWpm: 28, speedScale: 0.8, spawnScale: 1.3 }),
      normal: Object.freeze({ startWpm: 22, minWpm: 14, maxWpm: 40, speedScale: 1, spawnScale: 1 }),
    }),
    /** Practice XP is a share of what the same flight would earn in Challenge, and capped per session. */
    xpShare: 0.25,
    xpCap: 30,
  }),

  /** A safe practice window at the start of a flight: no feather is lost until BOTH limits have passed. */
  warmUp: Object.freeze({
    seconds: 60,
    words: 18, // words finished or safely recycled
  }),

  /** Feathers (the hearts in the HUD): the forgiving failure system once the warm-up is over. */
  feathers: Object.freeze({
    max: 3,
    /** After losing a feather, further misses are free for this long (clear the pile-up and recover). */
    recoverySeconds: 1.5,
    /** Every Nth word of an unbroken streak (x10, x20 ...) gives one lost feather back. */
    restoreEveryCombo: 10,
  }),

  /** Adaptive pacing (rubber-banding). `wpm` below means words per minute at 5 letters a word. */
  pacing: Object.freeze({
    /** How many of the most recent finished words make up the rolling WPM (5-8). */
    windowWords: 6,
    /** The rolling WPM is not trusted until this many words are finished; before that the start pace is used. */
    minSamples: 2,
    startWpm: 22, // a comfortable pace to settle in at (~20-25 WPM)
    minWpm: 14, // the slowest the game will ever go
    maxWpm: 60,

    /** Reward ramp: steady accuracy at/above this WPM makes the game keep a little ahead of the player. */
    rampFromWpm: 35,
    rampAccuracy: 90, // percent
    rampStretch: 1.12, // pace target = rolling WPM x this, while ramping

    /** Pace eases like a spring, per second: slow to speed up (gentle), quicker to ease off (kind). */
    easeUp: 0.3,
    easeDown: 0.8,

    /** Idle: with a word on screen and no key for this long the pace fades towards minWpm over the next `idleFade` seconds. */
    idleGraceSeconds: 6,
    idleFadeSeconds: 6,

    /** Word travel speed (world units a second) = wpm x perWpm, kept between min and max. A word travels about 43 units. */
    speed: Object.freeze({ perWpm: 0.115, min: 2, max: 6.5 }),

    /** Time between spawns = (letters per word / typing speed in letters a second) / load, then widened by relief. */
    spawn: Object.freeze({
      avgLetters: 5,
      load: 0.7, // the share of the player's capacity a spawn rate may use
      minSeconds: 1.2,
      maxSeconds: 6,
    }),

    /** Relief: when the player falls behind or words crowd the sky, spawns widen and words slow down, smoothly. */
    relief: Object.freeze({
      spawnWiden: 0.25, // up to +25% between spawns
      speedEase: 0.2, // up to -20% word speed
      crowdWords: 4, // this many words at once counts as crowded
      belowPaceRatio: 0.85, // rolling WPM under this share of the pace counts as falling behind
      easeIn: 2.5, // per second
      easeOut: 0.35,
      missPaceDrop: 0.9, // a miss lowers the pace to 90%
    }),

    /** The longest minimum word length allowed while the pace is still low (beginners keep short words longer). */
    wordLengthCaps: Object.freeze([
      Object.freeze({ belowWpm: 30, maxMinLength: 5 }),
      Object.freeze({ belowWpm: 40, maxMinLength: 6 }),
    ]),

    /** The sky behind the words scrolls at this speed times (word speed / the speed at startWpm), kept within the range. */
    scenery: Object.freeze({ baseSpeed: 8, minFactor: 0.8, maxFactor: 1.8 }),
  }),
})
