const UTC_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function starsForPerformance(characters, mistakes) {
  const typed = Math.max(0, Math.floor(Number(characters) || 0))
  const errors = Math.max(0, Math.floor(Number(mistakes) || 0))
  if (!typed) return 0
  const accuracy = Math.round(typed / (typed + errors) * 100)
  return accuracy >= 95 ? 3 : accuracy >= 80 ? 2 : 1
}

export function roundRewardForPerformance(characters, mistakes) {
  const correctCharacters = Math.max(0, Math.floor(Number(characters) || 0))
  const stars = starsForPerformance(correctCharacters, mistakes)
  return { characters: correctCharacters, stars, starBonusXp: stars * 5, xp: correctCharacters + stars * 5 }
}

function isValidUtcDate(value) {
  if (typeof value !== 'string' || !UTC_DATE_RE.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function normalizeSpeedBonusByUtcDay(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const clean = Object.entries(value)
    .filter(([day, amount]) => isValidUtcDate(day) && Number.isFinite(Number(amount)))
    .map(([day, amount]) => [day, Math.max(0, Math.min(15, Math.floor(Number(amount))))])
    .sort(([left], [right]) => left.localeCompare(right))
    .slice(-400)
  return Object.fromEntries(clean)
}

export function guestRoundReward({ mode, characters, stars, speedBonusByUtcDay, finishedAt }) {
  const typed = Math.max(0, Math.floor(Number(characters) || 0))
  const requestedBonus = Math.max(0, Math.min(15, Math.floor(Number(stars) || 0) * 5))
  if (mode !== 'speed') return { xp: typed + requestedBonus, starBonusXp: requestedBonus, speedBonusByUtcDay: normalizeSpeedBonusByUtcDay(speedBonusByUtcDay) }

  const timestamp = Number(finishedAt)
  const day = Number.isFinite(timestamp) ? new Date(timestamp).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
  const history = normalizeSpeedBonusByUtcDay(speedBonusByUtcDay)
  const allowedBonus = Math.min(requestedBonus, Math.max(0, 15 - (history[day] ?? 0)))
  return {
    xp: typed + allowedBonus,
    starBonusXp: allowedBonus,
    speedBonusByUtcDay: allowedBonus ? { ...history, [day]: (history[day] ?? 0) + allowedBonus } : history,
  }
}
