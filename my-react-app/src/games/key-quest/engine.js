import { LEVELS, SENTENCES } from './content.js'

export const MODES = {
  home: { prompt: 'a s d f j k l ; as df jk l; ', seconds: null },
  words: { prompt: 'cat sun star book play and learn', seconds: null },
  speed: { prompt: 'the little bird can fly and play in the bright blue sky', seconds: 60 },
}

const pick = (items, rng) => items[Math.floor(rng() * items.length)]
const group = (pool, length, rng) => Array.from({ length }, () => pick([...pool], rng)).join('')

function sample(items, count, rng) {
  const left = [...items]
  const chosen = []
  while (chosen.length < count && left.length) chosen.push(left.splice(Math.floor(rng() * left.length), 1)[0])
  return chosen
}

export function levelCount(mode) {
  return LEVELS[mode]?.length ?? 0
}

// A fresh, randomized prompt so replays are never identical. `avoid` stops a sentence repeating back to back.
export function buildPrompt(mode, level = 0, rng = Math.random, avoid = '') {
  const lesson = LEVELS[mode]?.[level]
  if (!lesson) throw new RangeError('Unknown Key Quest lesson.')
  if (lesson.kind === 'sentences') return pick(SENTENCES.filter((sentence) => sentence !== avoid), rng)
  if (lesson.kind === 'words') return sample(lesson.pool, 5, rng).join(' ')
  if (lesson.kind === 'pairs') return Array.from({ length: 6 }, () => group(lesson.pool, 2, rng)).join(' ')
  return Array.from({ length: 6 }, () => group(lesson.pool, 3, rng)).join(' ')
}

export function startRound(mode, now, level = 0, rng = Math.random) {
  if (!MODES[mode]) throw new RangeError('Unknown Key Quest mode.')
  return {
    mode, level, prompt: buildPrompt(mode, level, rng), startedAt: now, position: 0, mistakes: 0, streak: 0,
    banked: 0, bankedWords: 0, finishedAt: null,
  }
}

const countWords = (text) => (text.match(/\S+/g) ?? []).length

export function typeCharacter(round, character, now, rng = Math.random) {
  if (round.finishedAt !== null) return round
  const limit = MODES[round.mode].seconds
  if (limit && now >= round.startedAt + limit * 1000) return finishRound(round, round.startedAt + limit * 1000)
  if (character.toLowerCase() !== round.prompt[round.position].toLowerCase()) {
    return { ...round, mistakes: round.mistakes + 1, streak: 0 }
  }
  const next = { ...round, position: round.position + 1, streak: round.streak + 1 }
  if (next.position < next.prompt.length) return next
  // a timed round keeps going: bank the finished prompt and hand over a new one straight away
  if (limit) {
    return {
      ...next, banked: next.banked + next.prompt.length, bankedWords: next.bankedWords + countWords(next.prompt),
      prompt: buildPrompt(round.mode, round.level, rng, round.prompt), position: 0,
    }
  }
  return finishRound(next, now)
}

export function isLessonComplete(round) {
  return round.finishedAt !== null && !MODES[round.mode].seconds && round.position === round.prompt.length
}

// A lesson unlocks after the previous one earns at least two stars.
export function isLevelUnlocked(lessons, mode, level) {
  return level === 0 || (lessons?.[`${mode}-${level - 1}`] ?? 0) >= 2
}

export function isNewBest(previousBest, stats, mode) {
  return mode === 'speed' && stats.wpm > 0 && stats.wpm > (previousBest ?? 0)
}

export function finishRound(round, now) {
  return round.finishedAt === null ? { ...round, finishedAt: now } : round
}

export function roundStats(round, now) {
  const elapsed = Math.max(1, ((round.finishedAt ?? now) - round.startedAt) / 1000)
  const typed = (round.banked ?? 0) + round.position
  const attempts = typed + round.mistakes
  const accuracy = attempts ? Math.round(typed / attempts * 100) : 100
  const completed = round.prompt.slice(0, round.position)
  const words = (round.bankedWords ?? 0) + (completed.match(/\S+(?=\s)/g) ?? []).length
    + (round.position === round.prompt.length && /\S$/.test(completed) ? 1 : 0)
  const stars = typed === 0 ? 0 : accuracy >= 95 ? 3 : accuracy >= 80 ? 2 : 1
  return {
    accuracy,
    wpm: Math.round(typed / 5 / (elapsed / 60)),
    words,
    stars,
    xp: typed ? typed + stars * 5 : 0,
  }
}

export function fingerFor(key) {
  if ('aqz'.includes(key)) return 'leftPinky'
  if ('swx'.includes(key)) return 'leftRing'
  if ('dec'.includes(key)) return 'leftMiddle'
  if ('frtgvb'.includes(key)) return 'leftIndex'
  if ('yuhnjm'.includes(key)) return 'rightIndex'
  if ('ik,'.includes(key)) return 'rightMiddle'
  if ('ol.'.includes(key)) return 'rightRing'
  if ('p;/'.includes(key)) return 'rightPinky'
  return key === ' ' ? 'thumbs' : null
}
