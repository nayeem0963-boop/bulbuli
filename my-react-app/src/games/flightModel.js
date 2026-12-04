import { MathUtils } from 'three'

/**
 * Sky Typewriter's flight model: pure maths, no React, so it can be tested.
 *
 * The aircraft never snaps. Every frame its flight state (sideways drift, height, roll, pitch, yaw) is moved a
 * fraction of the way towards a TARGET (frame-rate independent, like `MathUtils.damp`: next = lerp(current, target,
 * 1 - exp(-lambda * dt))), using a critically damped spring so even a sudden new target starts gently.
 *
 * The targets come from typing. A correct key "aims" the aircraft at the word being typed (its x and y). The aim
 * fades out over about a second after the last key, so between words the targets fall back to zero and the damped
 * state eases the aircraft back to level flight: that is the auto-leveling spring return.
 */
export const MAX_BANK = MathUtils.degToRad(18) // the most it will ever roll
export const MAX_PITCH = MathUtils.degToRad(10)
export const MAX_YAW = MathUtils.degToRad(12)
export const FLIGHT_LIMITS = { x: 1.5, y: 0.9 } // how far it may drift from its cruising spot
export const MAX_DT = 0.05 // a long frame (tab switch, hiccup) never makes a big jump

// how long each part takes to settle on its target, in seconds (bigger = lazier). The bank is quicker than the turn
// of the nose, like a real turn: the wing drops first and the nose follows.
export const SMOOTH_TIME = { x: 0.6, y: 0.5, roll: 0.45, pitch: 0.4, yaw: 0.55 }

/**
 * A critically damped spring ("smooth damp"): like a lerp, but it also keeps a velocity, so a sudden new target makes
 * the value start moving gently (no instant jump in speed) and glide in without overshooting. `velocity` is
 * an object `{ value }` that carries the speed from frame to frame. Frame-rate independent.
 */
export function smoothDamp(current, target, velocity, smoothTime, dt) {
  const omega = 2 / Math.max(0.0001, smoothTime)
  const x = omega * dt
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
  const change = current - target
  const temp = (velocity.value + omega * change) * dt
  velocity.value = (velocity.value - omega * temp) * decay
  return target + (change + temp) * decay
}

/** A shared, mutable signal other parts of the scene read each frame (the scenery speeds up with it). 0 = cruising, 1 = full impulse. */
export const flightSignal = { surge: 0 }

/** Attack-decay bump: 0 at t = 0, exactly 1 at t = tau, then eases back to 0. Used for the lift, surge and hit kicks. */
export function envelope(t, tau) {
  if (!(t > 0) || !(tau > 0) || !Number.isFinite(t)) return 0
  const x = t / tau
  return x > 40 ? 0 : x * Math.exp(1 - x)
}

/** How strongly typing is steering the aircraft: full while keys are being pressed, gone about 1.4 s after the last one. */
export function aimWeight(secondsSinceKey) {
  const hold = 0.35 // keep steering a moment after a key
  const fade = 1.05 // then fade out smoothly
  if (!(secondsSinceKey >= 0)) return 0
  if (secondsSinceKey <= hold) return 1
  const u = MathUtils.clamp((secondsSinceKey - hold) / fade, 0, 1)
  return 1 - u * u * (3 - 2 * u) // smoothstep down
}

/**
 * The state the aircraft is heading for.
 * `flight` is the current { x, y } offset; `aim` is the word being typed, in world coordinates ({ x, y } or null);
 * `baseY` is the aircraft's cruising height in the world. All "since" values are seconds.
 */
export function flightTargets({ flight, aim, baseY = -1, sinceKey = Infinity, sinceWord = Infinity, sinceHurt = Infinity }) {
  const weight = aim ? aimWeight(sinceKey) : 0
  // -1..1: where the target is, sideways and up, relative to the aircraft
  const leadX = aim ? MathUtils.clamp((aim.x - flight.x) / 6, -1, 1) : 0
  const leadY = aim ? MathUtils.clamp((aim.y - (baseY + flight.y)) / 5, -1, 1) : 0

  // word complete: climb a little, with a nose-up and a short speed impulse (all ease in and out)
  const lift = envelope(sinceWord, 0.32)
  const surge = Math.min(1, envelope(sinceWord, 0.4) + 0.25 * envelope(sinceKey, 0.14))
  // a missed word dips the nose for a moment
  const dip = envelope(sinceHurt, 0.22)

  return {
    // drift towards the target, but only 30% of the way and never far, so the word stays on screen
    x: MathUtils.clamp(aim ? aim.x * 0.3 : 0, -FLIGHT_LIMITS.x, FLIGHT_LIMITS.x) * weight,
    y: MathUtils.clamp(aim ? (aim.y - baseY) * 0.12 : 0, -0.5, FLIGHT_LIMITS.y) * weight + 0.45 * lift,
    // +x is towards the left of the screen (the camera is behind): a turn towards +x banks the +x wing DOWN, which is a negative roll
    roll: MathUtils.clamp(-leadX * MAX_BANK * weight, -MAX_BANK, MAX_BANK),
    // yaw turns the nose the same way as the bank (roll and yaw share leadX, so they are always coupled)
    yaw: MathUtils.clamp(leadX * MAX_YAW * weight, -MAX_YAW, MAX_YAW),
    // negative pitch lifts the nose (target above: nose up); a lift and a miss add their own small kicks
    pitch: MathUtils.clamp(-leadY * MAX_PITCH * weight - 0.07 * lift + 0.2 * dip, -MAX_PITCH, MAX_PITCH),
    surge,
    lift,
  }
}

/**
 * Moves the flight state towards its targets by one frame. Mutates and returns `state`.
 * Each channel is a critically damped spring (see smoothDamp); `MathUtils.damp` would do the same job with a plain
 * exponential lerp, but the spring also starts and stops softly, which is what keeps the roll from ever feeling snappy.
 */
export function stepFlight(state, targets, rawDt) {
  const dt = MathUtils.clamp(rawDt, 0, MAX_DT)
  for (const key of ['x', 'y', 'roll', 'pitch', 'yaw']) {
    state.velocity[key] ??= { value: 0 }
    state[key] = smoothDamp(state[key], targets[key], state.velocity[key], SMOOTH_TIME[key], dt)
  }
  state.roll = MathUtils.clamp(state.roll, -MAX_BANK, MAX_BANK)
  state.pitch = MathUtils.clamp(state.pitch, -MAX_PITCH, MAX_PITCH)
  state.yaw = MathUtils.clamp(state.yaw, -MAX_YAW, MAX_YAW)
  return state
}

export const newFlightState = () => ({ x: 0, y: 0, roll: 0, pitch: 0, yaw: 0, velocity: {} })
