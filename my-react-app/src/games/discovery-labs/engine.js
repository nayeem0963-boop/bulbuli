import { MODES } from './content.js'

export const INITIAL_WEATHER = { sun: false, cool: false, drops: false }

export function weatherStages(weather) {
  const vapour = weather.sun
  const cloud = vapour && weather.cool
  return { vapour, cloud, rain: cloud && weather.drops }
}

export function weatherAnswer(index, weather) {
  const stages = weatherStages(weather)
  return [stages.vapour, stages.cloud, stages.rain][index] === true
}

export function rewards(mistakes, total) {
  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1
  return { stars, xp: total * 10 + stars * 5 }
}

export function startDiscovery(mode) {
  if (!MODES[mode]) throw new RangeError('Unknown discovery lab.')
  return { mode, step: 0, mistakes: 0, solved: false, finished: false }
}

export function answerDiscovery(round, correct) {
  if (round.finished || round.solved) return round
  return correct ? { ...round, solved: true } : { ...round, mistakes: round.mistakes + 1 }
}

export function nextDiscovery(round) {
  if (round.finished || !round.solved) return round
  return round.step + 1 === MODES[round.mode].steps.length
    ? { ...round, finished: true }
    : { ...round, step: round.step + 1, solved: false }
}
