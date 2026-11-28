import { LEVELS, SENTENCES } from './content.js'
import { roundRewardForPerformance } from './rewards.js'

export const MODES = {
  home: { prompt: 'a s d f j k l ; as df jk l; ', seconds: 60 },
  words: { prompt: 'cat sun star book play and learn', seconds: 60 },
  speed: { prompt: 'the little bird can fly and play in the bright blue sky', seconds: 60 },
}
export const SPEED_DURATIONS = [60, 180, 300, 600, 900, 1800]
export const DIFFICULTY_THRESHOLDS = {
  warmup: { samples: 3, minWpm: 22, minAccuracy: 96 },
  growing: { samples: 4, minWpm: 32, minAccuracy: 97 },
  downshift: { samples: 3, maxAccuracy: 82 },
}
export const DIFFICULTY_STAGES = { 1: 'warmup', 2: 'growing', 3: 'master' }

const pick = (items, rng) => items[Math.floor(rng() * items.length)]
const group = (pool, length, rng) => Array.from({ length }, () => pick([...pool], rng)).join('')
export const HOME_FINGER_ASSIGNMENTS = { a: 'leftPinky', s: 'leftRing', d: 'leftMiddle', f: 'leftIndex', j: 'rightIndex', k: 'rightMiddle', l: 'rightRing', ';': 'rightPinky' }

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
function pickNotRecent(items, rng, recent = [], avoid = '') {
  const recentSet = new Set(recent)
  const fresh = items.filter((item) => item !== avoid && !recentSet.has(item))
  const notImmediate = items.filter((item) => item !== avoid)
  return pick(fresh.length ? fresh : notImmediate.length ? notImmediate : items, rng)
}

function wordAt(prompt, position) {
  if (!prompt) return ''
  const index = Math.max(0, Math.min(position, prompt.length - 1))
  const start = prompt.lastIndexOf(' ', prompt[index] === ' ' ? index - 1 : index) + 1
  const nextSpace = prompt.indexOf(' ', index)
  const end = nextSpace < 0 ? prompt.length : nextSpace
  return prompt.slice(start, end).replace(/^[^a-z]+|[^a-z]+$/gi, '').toLowerCase()
}

function weightedPick(items, weights, rng) {
  const total = items.reduce((sum, item) => sum + weights[item], 0)
  let ticket = Math.min(total - 1, Math.floor(rng() * total))
  for (const item of items) {
    ticket -= weights[item]
    if (ticket < 0) return item
  }
  return items[items.length - 1]
}

function buildWordPrompt(pool, rng, { recentWords = [], wordMistakes = {} } = {}, avoid = '') {
  const all = [...new Set(pool)]
  const recent = new Set((Array.isArray(recentWords) ? recentWords : []).slice(-10).filter((word) => typeof word === 'string'))
  if (!wordMistakes || typeof wordMistakes !== 'object' || Array.isArray(wordMistakes)) wordMistakes = {}
  let candidates = all.filter((word) => !recent.has(word))
  if (candidates.length < 5) candidates = all

  // Choose up to two due words; recent words get a short cooldown, not a permanent ban.
  const weights = Object.fromEntries(candidates.map((word) => [word, 1 + Math.min(5, Math.max(0, wordMistakes[word] ?? 0))]))
  const due = all.filter((word) => (wordMistakes[word] ?? 0) > 0)
  const selected = []
  while (selected.length < Math.min(2, due.length) && due.some((word) => !selected.includes(word))) {
    const available = due.filter((word) => !selected.includes(word))
    const word = weightedPick(available, weights, rng)
    selected.push(word)
  }
  const fill = sample(candidates.filter((word) => !selected.includes(word)), 5 - selected.length, rng)
  let chosen = sample([...selected, ...fill], Math.min(5, all.length), rng)
  if (chosen.join(' ') === avoid && chosen.length > 1) chosen = [...chosen.slice(1), chosen[0]]
  return chosen.join(' ')
}

export function difficultyForPerformance(metrics, currentStage = 1, thresholds = DIFFICULTY_THRESHOLDS) {
  const stage = Math.max(1, Math.min(3, Math.floor(Number(currentStage) || 1)))
  const history = Array.isArray(metrics)
    ? metrics.filter((item) => Number.isFinite(item?.wpm) && item.wpm >= 0 && Number.isFinite(item?.accuracy) && item.accuracy >= 0 && item.accuracy <= 100)
    : []
  const downshift = thresholds?.downshift ?? DIFFICULTY_THRESHOLDS.downshift
  if (history.length >= downshift.samples && history.slice(-downshift.samples).every((item) => item.accuracy < downshift.maxAccuracy)) return Math.max(1, stage - 1)
  if (stage === 1 || stage === 2) {
    const rule = stage === 1 ? thresholds?.warmup ?? DIFFICULTY_THRESHOLDS.warmup : thresholds?.growing ?? DIFFICULTY_THRESHOLDS.growing
    const recent = history.slice(-rule.samples)
    if (recent.length === rule.samples) {
      const averageWpm = recent.reduce((sum, item) => sum + item.wpm, 0) / recent.length
      const averageAccuracy = recent.reduce((sum, item) => sum + item.accuracy, 0) / recent.length
      if (averageWpm >= rule.minWpm && averageAccuracy >= rule.minAccuracy) return stage + 1
    }
  }
  return stage
}

const validSpeedDuration = (durationSeconds) => SPEED_DURATIONS.includes(Number(durationSeconds))

export function normalizeSpeedRecords(value) {
  const source = value?.version === 1 && value.records && typeof value.records === 'object' && !Array.isArray(value.records) ? value.records : {}
  const records = {}
  for (const duration of SPEED_DURATIONS) {
    const record = source[String(duration)]
    if (!record || typeof record !== 'object') continue
    const wpm = Math.floor(Number(record.wpm))
    const accuracy = Math.floor(Number(record.accuracy))
    if (!Number.isFinite(wpm) || wpm <= 0 || wpm > 1000 || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) continue
    const date = typeof record.date === 'string' && Number.isFinite(Date.parse(record.date)) ? new Date(record.date).toISOString() : null
    records[String(duration)] = { wpm, accuracy, date }
  }
  return { version: 1, records }
}

export function getDurationRecord(value, durationSeconds) {
  if (!validSpeedDuration(durationSeconds)) return null
  return normalizeSpeedRecords(value).records[String(durationSeconds)] ?? null
}

export function isNewDurationBest(value, durationSeconds, stats) {
  return validSpeedDuration(durationSeconds) && Number.isFinite(stats?.wpm) && stats.wpm > 0 && stats.wpm > (getDurationRecord(value, durationSeconds)?.wpm ?? 0)
}

export function updateDurationRecord(value, durationSeconds, stats, date = new Date().toISOString()) {
  const normalized = normalizeSpeedRecords(value)
  if (!isNewDurationBest(normalized, durationSeconds, stats)) return normalized
  const validDate = typeof date === 'string' && Number.isFinite(Date.parse(date)) ? new Date(date).toISOString() : null
  return {
    ...normalized,
    records: { ...normalized.records, [String(durationSeconds)]: { wpm: Math.floor(stats.wpm), accuracy: Math.max(0, Math.min(100, Math.floor(stats.accuracy ?? 0))), date: validDate } },
  }
}

function speedPoolForStage(stage) {
  if (stage >= 3) return LEVELS.words[6].pool
  if (stage === 2) return LEVELS.words[5].pool
  return SENTENCES
}

export function buildPrompt(mode, level = 0, rng = Math.random, avoid = '', session = {}) {
  const lesson = LEVELS[mode]?.[level]
  if (!lesson) throw new RangeError('Unknown Key Quest lesson.')
  if (lesson.kind === 'words') return buildWordPrompt(lesson.pool, rng, session, avoid)
  if (lesson.kind === 'sentences' || lesson.kind === 'stories') {
    const pool = mode === 'speed' ? speedPoolForStage(session.difficultyStage ?? 1) : lesson.pool ?? SENTENCES
    if (mode === 'words') return pool[(session.promptIndex ?? 0) % pool.length]
    return pickNotRecent(pool, rng, session.recentPrompts ?? [], avoid)
  }
  if (lesson.kind === 'pairs') return Array.from({ length: 6 }, () => group(lesson.pool, 2, rng)).join(' ')
  return Array.from({ length: 6 }, () => group(lesson.pool, 3, rng)).join(' ')
}

export function startRound(mode, now, level = 0, rng = Math.random, durationSeconds = MODES[mode]?.seconds) {
  if (!MODES[mode]) throw new RangeError('Unknown Key Quest mode.')
  const prompt = buildPrompt(mode, level, rng)
  return {
    mode, level, durationSeconds, prompt, startedAt: now, position: 0, mistakes: 0, mistakeKeys: {}, streak: 0,
    banked: 0, bankedWords: 0, bankedPrompts: 0, keyStats: {}, wordMistakes: {}, recentWords: [], recentPrompts: [prompt], promptIndex: 0,
    difficultyStage: 1, highestDifficulty: 1, difficultyHistory: [], promptStartedAt: now, promptMistakes: 0, finishedAt: null,
  }
}

export function buildKeyDrill(keys, length = 6, rng = Math.random, strategy = 'mix') {
  const allowed = [...new Set([...String(keys).toLowerCase()])]
  if (!allowed.length || allowed.some((key) => !fingerFor(key))) throw new RangeError('Drills only use mapped keyboard keys.')
  if (!Number.isInteger(length) || length < 4 || length > 12) throw new RangeError('Drill length must be from 4 to 12 keys.')
  if (!['mix', 'alternate'].includes(strategy)) throw new RangeError('Unknown drill strategy.')
  return Array.from({ length }, (_, index) => strategy === 'alternate' ? allowed[index % allowed.length] : pick(allowed, rng)).join('')
}

export function startKeyDrill({ id, keys, length = 6, strategy = 'mix', now, rng = Math.random }) {
  const prompt = buildKeyDrill(keys, length, rng, strategy)
  return { mode: 'home', level: 0, durationSeconds: null, prompt, startedAt: now, position: 0, mistakes: 0, mistakeKeys: {}, keyStats: {}, streak: 0, banked: 0, bankedWords: 0, finishedAt: null, practiceOnly: true, drillId: id, drillKeys: keys, drillLength: length, drillStrategy: strategy }
}

const validSkillKey = (key) => /^[a-z;,./ ]$/.test(key)
export function normalizeKeyStats(value) {
  if (value?.version !== 1 || !value.keys || typeof value.keys !== 'object') return { version: 1, keys: {} }
  const keys = {}
  for (const [key, counts] of Object.entries(value.keys).slice(0, 40)) {
    if (!validSkillKey(key)) continue
    const attempts = Math.min(100000, Math.max(0, Math.floor(Number(counts?.attempts) || 0)))
    const correct = Math.min(attempts, Math.max(0, Math.floor(Number(counts?.correct) || 0)))
    if (attempts) keys[key] = { attempts, correct }
  }
  return { version: 1, keys }
}
export function mergeKeyStats(previous, session) {
  const current = normalizeKeyStats(previous)
  const addition = session && typeof session === 'object' ? session : {}
  const keys = { ...current.keys }
  for (const [key, value] of Object.entries(addition)) {
    if (!validSkillKey(key)) continue
    const old = keys[key] ?? { attempts: 0, correct: 0 }
    const attempts = Math.min(100000, old.attempts + Math.max(0, Math.floor(Number(value?.attempts) || 0)))
    const correct = Math.min(attempts, old.correct + Math.max(0, Math.floor(Number(value?.correct) || 0)))
    keys[key] = { attempts, correct }
  }
  return { version: 1, keys }
}
export function weakKeysFromStats(value, max = 3, minAttempts = 4, maxAccuracy = 80) {
  return Object.entries(normalizeKeyStats(value).keys)
    .filter(([, counts]) => counts.attempts >= minAttempts && counts.correct / counts.attempts * 100 < maxAccuracy)
    .sort((a, b) => a[1].correct / a[1].attempts - b[1].correct / b[1].attempts || b[1].attempts - a[1].attempts)
    .slice(0, max).map(([key]) => key)
}

const countWords = (text) => (text.match(/\S+/g) ?? []).length

export function typeCharacter(round, character, now, rng = Math.random) {
  if (round.finishedAt !== null) return round
  const limit = round.durationSeconds === undefined ? MODES[round.mode].seconds : round.durationSeconds
  if (limit && now >= round.startedAt + limit * 1000) return finishRound(round, round.startedAt + limit * 1000)
  const expected = round.prompt[round.position].toLowerCase()
  const oldSkill = round.keyStats?.[expected] ?? { attempts: 0, correct: 0 }
  const keyStats = { ...round.keyStats, [expected]: { attempts: oldSkill.attempts + 1, correct: oldSkill.correct + (character.toLowerCase() === expected ? 1 : 0) } }
  if (character.toLowerCase() !== expected) {
    const isWordLesson = round.mode === 'words' && LEVELS.words[round.level]?.kind === 'words'
    const missedWord = isWordLesson ? wordAt(round.prompt, round.position) : ''
    const wordMistakes = missedWord ? { ...round.wordMistakes, [missedWord]: (round.wordMistakes?.[missedWord] ?? 0) + 1 } : round.wordMistakes
    return { ...round, keyStats, wordMistakes, mistakes: round.mistakes + 1, promptMistakes: (round.promptMistakes ?? 0) + 1, mistakeKeys: { ...round.mistakeKeys, [expected]: (round.mistakeKeys?.[expected] ?? 0) + 1 }, streak: 0 }
  }
  const next = { ...round, keyStats, position: round.position + 1, streak: round.streak + 1 }
  if (next.position < next.prompt.length) return next
  // a timed round keeps going: bank the finished prompt and hand over a new one straight away
  if (limit) {
    const lesson = LEVELS[round.mode]?.[round.level]
    const recentWords = lesson?.kind === 'words' ? [...(round.recentWords ?? []), ...round.prompt.split(' ')].slice(-10) : round.recentWords
    const recentPrompts = [...(round.recentPrompts ?? []), round.prompt].slice(-8)
    const promptIndex = round.mode === 'words' && (lesson?.kind === 'sentences' || lesson?.kind === 'stories')
      ? ((round.promptIndex ?? 0) + 1) % lesson.pool.length
      : round.promptIndex ?? 0
    const banked = round.banked + round.prompt.length
    const promptElapsed = Math.max(1, (now - (round.promptStartedAt ?? round.startedAt)) / 1000)
    const performance = { wpm: Math.round(round.prompt.length / 5 / (promptElapsed / 60)), accuracy: Math.round(round.prompt.length / (round.prompt.length + (round.promptMistakes ?? 0)) * 100) }
    const difficultyHistory = round.mode === 'speed' ? [...(round.difficultyHistory ?? []), performance].slice(-4) : round.difficultyHistory ?? []
    const difficultyStage = round.mode === 'speed' ? difficultyForPerformance(difficultyHistory, round.difficultyStage ?? 1) : round.difficultyStage ?? 1
    const prompt = buildPrompt(round.mode, round.level, rng, round.prompt, {
      recentWords,
      wordMistakes: round.wordMistakes,
      recentPrompts,
      promptIndex,
      difficultyStage,
    })
    return {
      ...next, banked, bankedWords: next.bankedWords + countWords(next.prompt), bankedPrompts: (next.bankedPrompts ?? 0) + 1,
      prompt, position: 0, recentWords, recentPrompts, promptIndex, difficultyStage,
      highestDifficulty: Math.max(round.highestDifficulty ?? 1, difficultyStage), difficultyHistory, promptStartedAt: now, promptMistakes: 0,
    }
  }
  return finishRound(next, now)
}

export function isLessonComplete(round) {
  return !round.practiceOnly && round.finishedAt !== null && round.mode !== 'speed' && ((round.banked ?? 0) + round.position) > 0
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
  const missedWords = Object.entries(round.wordMistakes ?? {}).sort((left, right) => right[1] - left[1]).slice(0, 3).map(([word, count]) => ({ word, count }))
  const reward = roundRewardForPerformance(typed, round.mistakes)
  const stars = round.practiceOnly ? 0 : reward.stars
  const keyStats = Object.fromEntries(Object.entries(round.keyStats ?? {}).filter(([key]) => validSkillKey(key)))
  return {
    accuracy,
    wpm: Math.round(typed / 5 / (elapsed / 60)),
    characters: typed,
    mistakes: round.mistakes,
    words,
    completedPrompts: (round.bankedPrompts ?? 0) + (round.finishedAt !== null && round.position === round.prompt.length ? 1 : 0),
    missedKeys: Object.entries(round.mistakeKeys ?? {}).sort((left, right) => right[1] - left[1]).slice(0, 3).map(([key, count]) => ({ key, count })),
    missedWords,
    stars,
    xp: round.practiceOnly ? 0 : reward.xp,
    starBonusXp: round.practiceOnly ? 0 : reward.starBonusXp,
    keyStats,
  }
}

export function fingerFor(key) {
  key = key.toLowerCase()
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
