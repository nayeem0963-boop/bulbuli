import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CATALOG, disciplineCounts } from './learningCatalog.js'
import { groupCatalogEntries, subjectProgressSnapshot, subjectStartPath, totalKeyQuestLessons } from './subjectDashboardData.js'
import { readSubjectProgress } from './useSubjectProgress.js'

test('dashboard groups organize exactly the active catalog entries without changing discipline counts', () => {
  const expected = {
    math: ['math-hero', 'shape-explorer', 'adventure-run', 'math-master'],
    coding: ['html-architect', 'pro-coder', 'roboforge-3d'],
    typing: ['key-quest', 'sky-typewriter'],
    'creative-design': ['game-studio'],
    discovery: ['sky-science-explorer', 'world-explorer'],
  }

  for (const [discipline, ids] of Object.entries(expected)) {
    const grouped = groupCatalogEntries(discipline, CATALOG.filter((entry) => entry.primaryDiscipline === discipline))
    assert.deepEqual(grouped.flatMap((group) => group.entries.map((entry) => entry.id)), ids)
  }
  assert.deepEqual(disciplineCounts(), { math: 4, coding: 3, typing: 2, 'creative-design': 1, discovery: 2 })
  assert.equal(subjectStartPath('math'), '/?learn=math-hero')
  assert.equal(subjectStartPath('typing'), '/games/key-quest')
})

test('read-only recommendations require valid records and never treat XP, play count, or scores as mastery', () => {
  assert.deepEqual(subjectProgressSnapshot('typing', { 'key-quest': { plays: 9, bestScore: 100, lessons: { 'home-0': 7 } } }), { kind: 'empty', continue: false })
  assert.deepEqual(subjectProgressSnapshot('typing', { 'key-quest': { lessons: { 'home-0': 2 }, bestWpm: 31.8 } }), {
    kind: 'key-quest', completedLessons: 1, totalLessons: totalKeyQuestLessons(), bestWpm: 31, continue: true,
  })
  assert.deepEqual(subjectProgressSnapshot('typing', { 'key-quest': { lessons: { 'home-99': 3 }, bestWpm: -3 } }), { kind: 'empty', continue: false })
  assert.deepEqual(subjectProgressSnapshot('math', {}, { level: 2, questionNumber: 4 }), {
    kind: 'math-hero-run', level: 2, questionNumber: 4, continue: true,
  })
  assert.equal(subjectProgressSnapshot('math', { gamification: { totalXp: 9999 } }).continue, false)
  assert.equal(subjectProgressSnapshot('coding', { 'html-architect': { plays: 12 } }).continue, false)
})

test('dashboard progress reader uses the existing per-player key and only reads without migration or writes', () => {
  const calls = []
  const payload = { games: { 'key-quest': { bestWpm: 40 } }, mathHeroProgress: null, gamification: { totalXp: 800 } }
  const storage = {
    getItem(key) { calls.push(['get', key]); return JSON.stringify(payload) },
    setItem(...args) { calls.push(['set', ...args]) },
  }
  assert.deepEqual(readSubjectProgress('user/a', storage), payload.games ? { games: payload.games, mathHeroProgress: null } : null)
  assert.deepEqual(calls, [['get', 'bulbuli.tutorial-progress.v1.user%2Fa']])
  assert.deepEqual(readSubjectProgress('', storage), { games: {}, mathHeroProgress: null })
})
