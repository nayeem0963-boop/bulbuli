export const MODES = {
  home: { prompt: 'a s d f j k l ; as df jk l; ', seconds: null },
  words: { prompt: 'cat sun star book play and learn', seconds: null },
  speed: { prompt: 'the little bird can fly and play in the bright blue sky', seconds: 60 },
}

export function startRound(mode, now) {
  const config = MODES[mode]
  if (!config) throw new RangeError('Unknown Key Quest mode.')
  return { mode, prompt: config.prompt, startedAt: now, position: 0, mistakes: 0, streak: 0, finishedAt: null }
}

export function typeCharacter(round, character, now) {
  if (round.finishedAt !== null) return round
  const limit = MODES[round.mode].seconds
  if (limit && now >= round.startedAt + limit * 1000) return finishRound(round, round.startedAt + limit * 1000)
  if (character.toLowerCase() !== round.prompt[round.position].toLowerCase()) {
    return { ...round, mistakes: round.mistakes + 1, streak: 0 }
  }
  const next = { ...round, position: round.position + 1, streak: round.streak + 1 }
  return next.position === next.prompt.length ? finishRound(next, now) : next
}

export function finishRound(round, now) {
  return round.finishedAt === null ? { ...round, finishedAt: now } : round
}

export function roundStats(round, now) {
  const elapsed = Math.max(1, ((round.finishedAt ?? now) - round.startedAt) / 1000)
  const attempts = round.position + round.mistakes
  const accuracy = attempts ? Math.round(round.position / attempts * 100) : 100
  const completed = round.prompt.slice(0, round.position)
  const words = (completed.match(/\S+(?=\s)/g) ?? []).length
    + (round.position === round.prompt.length && /\S$/.test(completed) ? 1 : 0)
  const stars = round.position === 0 ? 0 : accuracy >= 95 ? 3 : accuracy >= 80 ? 2 : 1
  return {
    accuracy,
    wpm: Math.round(round.position / 5 / (elapsed / 60)),
    words,
    stars,
    xp: round.position ? round.position + stars * 5 : 0,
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
