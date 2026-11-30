import { LEVELS } from '../games/key-quest/content.js'

const GROUPS = {
  math: [
    { id: 'foundations', ids: ['math-hero', 'shape-explorer'] },
    { id: 'apply', ids: ['adventure-run'] },
    { id: 'challenge', ids: ['math-master'] },
  ],
  coding: [
    { id: 'web-development', ids: ['html-architect', 'pro-coder'] },
    { id: 'computational-thinking', ids: ['roboforge-3d'] },
  ],
  typing: [
    { id: 'structured-typing', ids: ['key-quest'] },
    { id: 'optional-practice', ids: ['sky-typewriter'] },
  ],
  'creative-design': [{ id: 'creative-activity', ids: ['game-studio'] }],
  discovery: [
    { id: 'structured-science', ids: ['sky-science-explorer'] },
    { id: 'xp-free-exploration', ids: ['world-explorer'] },
  ],
}

export const SUBJECT_GROUPS = Object.freeze(GROUPS)

export function groupCatalogEntries(discipline, entries) {
  const byId = new Map(entries.map((entry) => [entry.id, entry]))
  return (GROUPS[discipline] ?? []).map((group) => ({
    ...group,
    entries: group.ids.map((id) => byId.get(id)).filter(Boolean),
  })).filter((group) => group.entries.length > 0)
}

function validPositiveNumber(value) {
  return Number.isFinite(value) && value > 0
}

function completedKeyQuestLessons(record = {}) {
  const lessons = record.lessons && typeof record.lessons === 'object' && !Array.isArray(record.lessons)
    ? record.lessons
    : {}
  return ['home', 'words'].reduce((total, mode) => total + LEVELS[mode].filter((_, index) => {
    const stars = lessons[`${mode}-${index}`]
    return Number.isInteger(stars) && stars >= 1 && stars <= 3
  }).length, 0)
}

export function totalKeyQuestLessons() {
  return LEVELS.home.length + LEVELS.words.length
}

/** Read-only, evidence-based metrics. No aggregate XP, play counts, or scores are treated as mastery. */
export function subjectProgressSnapshot(discipline, games = {}, mathHeroProgress = null) {
  if (discipline === 'math' && mathHeroProgress && Number.isInteger(mathHeroProgress.level)
      && mathHeroProgress.level > 0 && Number.isInteger(mathHeroProgress.questionNumber)
      && mathHeroProgress.questionNumber > 0) {
    return {
      kind: 'math-hero-run',
      level: mathHeroProgress.level,
      questionNumber: mathHeroProgress.questionNumber,
      continue: true,
    }
  }

  if (discipline === 'typing') {
    const record = games['key-quest'] ?? {}
    const completedLessons = completedKeyQuestLessons(record)
    const bestWpm = validPositiveNumber(record.bestWpm) ? Math.floor(record.bestWpm) : 0
    if (completedLessons || bestWpm) {
      return {
        kind: 'key-quest',
        completedLessons,
        totalLessons: totalKeyQuestLessons(),
        bestWpm,
        continue: true,
      }
    }
  }

  return { kind: 'empty', continue: false }
}

export function subjectStartPath(discipline) {
  if (discipline === 'math') return '/?learn=math-hero'
  if (discipline === 'typing') return '/games/key-quest'
  if (discipline === 'coding') return '/games/html-architect'
  if (discipline === 'creative-design') return '/game'
  return '/games/sky-science-explorer'
}
