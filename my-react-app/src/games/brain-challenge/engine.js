// The Brain Challenge: 20 puzzles (five kinds at four levels), scoring, and the "puzzle power" result.
// It is a fun puzzle challenge, not an IQ test: it is not standardised and it never gives an "IQ number".
import { KINDS, LEVELS, buildQuestion } from './questions.js'
import { mulberry32 } from './random.js'

export const TEST_LENGTH = KINDS.length * LEVELS.length
/** Points for a right answer equal its level (1 to 4), so the harder puzzles count more. */
export const MAX_POINTS = KINDS.length * LEVELS.reduce((sum, level) => sum + level, 0)
export const BANDS = ['explorer', 'thinker', 'brainiac', 'genius']

/** A new test from a seed: the same seed always gives the same puzzles. Easy ones come first, the hardest last. */
export function buildTest(seed) {
  const random = mulberry32(seed)
  const questions = []
  for (const level of LEVELS) {
    for (const kind of KINDS) questions.push(buildQuestion(random, kind, level, `${kind}-${level}`))
  }
  return { seed, questions }
}

export const PRACTICE_PER_LEVEL = 2
export const PRACTICE_LENGTH = LEVELS.length * PRACTICE_PER_LEVEL

const signature = (q) => JSON.stringify([
  q.prompt.en, q.sequence, q.grid, q.shape,
  q.kind === 'odd' || q.kind === 'verbal' ? q.options.map((option) => JSON.stringify(option)).sort() : null,
])

/** Practice: eight puzzles of one kind (two at each level), none the same as another. Not scored and no XP. */
export function buildPractice(kind, seed) {
  const random = mulberry32(seed)
  const questions = []
  const seen = new Set() // across the levels too: easy and medium number rules can give the same row
  for (const level of LEVELS) {
    let made = 0
    for (let attempt = 0; made < PRACTICE_PER_LEVEL && attempt < 80; attempt += 1) {
      const question = buildQuestion(random, kind, level, `${kind}-${level}-${made}`)
      const sig = signature(question)
      if (seen.has(sig)) continue
      seen.add(sig)
      questions.push(question)
      made += 1
    }
  }
  return { seed, kind, questions }
}

/** Points for a list of chosen answers (an option number, or null/undefined for no answer). */
export function scoreTest(test, answers) {
  const byKind = Object.fromEntries(KINDS.map((kind) => [kind, { points: 0, max: 0, right: 0, total: 0 }]))
  let points = 0
  let right = 0
  test.questions.forEach((question, index) => {
    const row = byKind[question.kind]
    row.max += question.level
    row.total += 1
    if (answers[index] === question.answer) {
      points += question.level
      right += 1
      row.points += question.level
      row.right += 1
    }
  })
  return { points, right, total: test.questions.length, max: MAX_POINTS, percent: Math.round((points / MAX_POINTS) * 100), byKind }
}

/** The band for a score: Explorer, Thinker, Brainiac or Genius Puzzler. */
export function bandIndex(percent) {
  if (percent >= 80) return 3
  if (percent >= 55) return 2
  if (percent >= 30) return 1
  return 0
}

export const XP_FIRST_RESULT = 20
export const XP_PER_BAND = 15

/** XP is paid for the first result (and a little more for a higher band), then only for reaching a higher band. */
export function rewardXp(previousBand, band) {
  const before = Number.isInteger(previousBand) ? previousBand : -1
  if (before < 0) return XP_FIRST_RESULT + XP_PER_BAND * band
  return XP_PER_BAND * Math.max(0, band - before)
}
