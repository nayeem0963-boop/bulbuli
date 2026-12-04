/**
 * Sky Typewriter's live word list is a plain, mutable simulation shared through `wordsRef`:
 * WordSpawner moves / spawns / removes words every frame, useWordTyping advances a word's
 * `progressIndex` on key presses. The per-frame mutation lives here, in plain JS outside React,
 * so components only hand words over and never mutate them in place.
 */

/** Moves a live word `dz` towards the player; returns its new z. */
export function advanceWord(word, dz) {
  word.position.z -= dz
  return word.position.z
}

/* ---------- how words look and where they appear ---------- */

const smoothstep = (edge0, edge1, x) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * How big a word is drawn at depth `z`. Far words would be tiny dots, so they are drawn up to
 * `farBoost` times larger and shrink to their true size as they arrive (the bird is at z = 0).
 * A word that has just spawned also grows in from a smaller size over its first few steps.
 */
export function wordScale(z, { near = 9, far = 34, farBoost = 1.9, spawnZ = 36 } = {}) {
  const boost = 1 + (farBoost - 1) * smoothstep(near, far, z)
  const grow = 0.55 + 0.45 * smoothstep(0, 4, spawnZ - z)
  return boost * grow
}

// the camera sits 5 behind the bird, so a point at depth z is z + 5 from it
const CAMERA_BACK = 5
const project = (x, y, z) => [x / (z + CAMERA_BACK), (y + 1) / (z + CAMERA_BACK)]

/**
 * Picks where a new word appears so it does not land on top of one still in the distance:
 * tries a few random spots and keeps the one farthest, as seen from the camera, from the words already out there.
 * `random` is injectable so tests can replay a choice.
 */
export function pickSpawnPosition(existing, xRange, yRange, spawnZ, random = Math.random, tries = 12) {
  const crowded = existing.filter((word) => !word.completed && word.position.z > spawnZ - 20)
  let best = null
  for (let i = 0; i < tries; i += 1) {
    const x = xRange[0] + random() * (xRange[1] - xRange[0])
    const y = yRange[0] + random() * (yRange[1] - yRange[0])
    const [px, py] = project(x, y, spawnZ)
    let nearest = Infinity
    for (const word of crowded) {
      const [wx, wy] = project(word.position.x, word.position.y, word.position.z)
      nearest = Math.min(nearest, Math.hypot((px - wx) * 1.6, py - wy)) // words are wider than tall
    }
    if (!best || nearest > best.nearest) best = { x, y, nearest }
  }
  return { x: best.x, y: best.y, z: spawnZ }
}

/** How long a finished word's pill takes to pop away, in seconds. */
export const POP_DURATION = 0.38

/**
 * The size multiplier of a pill that has just been completed, `progress` from 0 to 1: it swells quickly to 1.35x
 * (a pulse) and then shrinks away to nothing. Starts at 1 so there is no jump at the moment the last key is pressed.
 */
export function popScale(progress) {
  const p = Math.min(1, Math.max(0, progress))
  if (p < 0.3) return 1 + 0.35 * Math.sin((p / 0.3) * (Math.PI / 2))
  const u = (p - 0.3) / 0.7
  return 1.35 * (1 - u * u)
}
