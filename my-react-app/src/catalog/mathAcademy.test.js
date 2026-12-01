import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { walkImports } from '../learning/tests/importGraph.js'
import { MATH_BANDS, MATH_UNITS, mathMasterBestAccuracy, resolveMathActivity } from './mathAcademy.js'
import { entriesForDiscipline } from './learningCatalog.js'

const auditedIds = [
  'number.count-compare', 'number.place-value', 'arithmetic.add-subtract',
  'arithmetic.multiply-divide', 'geometry.shape-properties', 'geometry.measure', 'applied.money-time',
  'number.fraction-decimal', 'applied.proportion',
  'algebra.pattern-equation', 'data.interpret-reason', 'algebra.advanced-models',
]

test('the four flexible bands retain the twelve audited skills and valid prerequisite links', () => {
  assert.deepEqual(MATH_BANDS.map(({ ages }) => ages), ['6–8', '8–10', '10–12', '12–14'])
  assert.deepEqual(MATH_UNITS.map(({ id }) => id), auditedIds)
  const index = new Map(MATH_UNITS.map((unit) => [unit.id, unit]))
  assert.equal(index.size, 12)
  for (const band of MATH_BANDS) {
    assert.ok(MATH_UNITS.some((unit) => unit.band === band.id))
    for (const language of ['en', 'bn']) {
      assert.ok(band.title[language] && band.description[language])
    }
  }

  function traverse(id, path = []) {
    assert.ok(index.has(id), `Unknown prerequisite ${id}`)
    assert.ok(!path.includes(id), `Circular prerequisite ${[...path, id].join(' → ')}`)
    for (const next of index.get(id).prerequisites) traverse(next, [...path, id])
  }
  for (const unit of MATH_UNITS) {
    assert.ok(MATH_BANDS.some((band) => band.id === unit.band))
    assert.deepEqual(unit.skillIds, [unit.id])
    traverse(unit.id)
    for (const language of ['en', 'bn']) {
      for (const field of ['title', 'objective', 'missing']) assert.ok(unit[field][language], `${unit.id}: ${field}/${language}`)
      if (unit.supported) assert.ok(unit.supported[language])
    }
  }
})

test('verified scope determines availability and activity links resolve through the four primary cards', () => {
  const expectedCoverage = {
    'coming-soon': [],
    'learn-practice': ['geometry.shape-properties'],
    practice: ['algebra.advanced-models'],
    partial: auditedIds.filter((id) => !['geometry.shape-properties', 'algebra.advanced-models'].includes(id)),
  }
  for (const [coverage, ids] of Object.entries(expectedCoverage)) {
    assert.deepEqual(MATH_UNITS.filter((unit) => unit.coverage === coverage).map((unit) => unit.id), ids)
  }
  const paths = new Set()
  for (const unit of MATH_UNITS) {
    const hasPractice = unit.activities.length > 0 || unit.lessons.length > 0
    assert.equal(hasPractice, unit.coverage !== 'coming-soon')
    assert.equal(Boolean(unit.supported), hasPractice)
    assert.deepEqual(unit.lessons, {
      'number.count-compare': ['counting', 'compare', 'number-lines'],
      'number.place-value': ['place-value'],
      'arithmetic.multiply-divide': ['equal-groups', 'share-and-group', 'decide-with-remainders', 'divide-in-chunks'],
      'geometry.shape-properties': ['turn-and-sort-shapes', 'find-the-mirror-line'],
      'applied.proportion': ['keep-the-ratio', 'find-the-price-for-one', 'percent-off'],
      'applied.money-time': ['read-the-clock', 'how-long-did-it-take', 'make-the-change'],
      'number.fraction-decimal': ['same-whole-equal-parts', 'fractions-of-different-wholes', 'build-a-decimal', 'fractions-beyond-one', 'add-and-subtract-decimals'],
      'geometry.measure': ['measure-with-a-ruler', 'around-or-inside', 'build-volume-in-layers'],
      'arithmetic.add-subtract': ['join-take-away', 'exchange-a-ten', 'make-a-ten', 'check-with-the-inverse'],
      'algebra.pattern-equation': ['number-lines', 'balance-both-sides'],
      'algebra.advanced-models': ['from-rule-to-graph'],
      'data.interpret-reason': ['read-the-bar-chart', 'predict-and-draw'],
    }[unit.id] ?? [])
    for (const activity of unit.activities) {
      const target = resolveMathActivity(activity)
      const title = target?.mode.title ?? target?.entry.title
      assert.ok(title?.en && title.bn)
      if (activity.entryId === 'math-master') assert.equal(activity.contentLanguage, 'en')
      paths.add(`/games/${target.mode.gameId}${target.mode.search ?? ''}`)
    }
  }
  assert.deepEqual([...paths].sort(), [
    '/games/bouncy-hop?track=count', '/games/math-hero', '/games/math-hero-pro',
    '/games/math-hero-pro-plus', '/games/math-master', '/games/shape-explorer',
  ])
  assert.equal(resolveMathActivity({ entryId: 'adventure-run', modeId: 'number-dash' }), null)
  assert.equal(resolveMathActivity({ entryId: 'key-quest', modeId: 'play' }), null)
  assert.equal(entriesForDiscipline('math').length, 4)
})

test('the map eagerly imports neither game engines nor renderers or progress writers', () => {
  const entry = fileURLToPath(new URL('./SubjectDashboard.jsx', import.meta.url))
  const { files, packages } = walkImports(entry, { includeDynamic: false })
  assert.ok(files.includes('src/catalog/MathAcademyMap.jsx'))
  assert.ok(files.includes('src/catalog/useSubjectProgress.js'))
  assert.deepEqual(files.filter((file) => /src\/catalog\/(counting|place-value|comparison|number-lines|number-world|join-take-away|exchange-a-ten|make-a-ten|check-inverse|arrays|division|remainders|shape-properties|geometry|fractions|time|money|ratio|rate|applied)\//.test(file)), [])
  assert.deepEqual(files.filter((file) => (
    /\/games\/.*\/(engine|index)\.[jt]sx?$/.test(file)
    || /\/games\/.*(?:Scene|Canvas)\.[jt]sx?$/.test(file)
    || ['src/hooks/useGameProgress.js', 'src/lib/xp.js'].includes(file)
  )), [])
  assert.deepEqual(packages.filter((name) => name === 'three' || name.startsWith('@react-three/')), [])
})

test('personal best accepts genuine Math Master accuracy fields without interpreting XP or scores', () => {
  assert.equal(mathMasterBestAccuracy(null), null)
  assert.equal(mathMasterBestAccuracy({ bestScore: 500, xp: 200 }), null)
  assert.equal(mathMasterBestAccuracy({ levels: { 1: { bestAccuracy: 101 }, 2: { bestAccuracy: '80' }, 11: { bestAccuracy: 99 } } }), null)
  assert.deepEqual(mathMasterBestAccuracy({ levels: { 1: { bestAccuracy: 55 }, 3: { bestAccuracy: 95 } } }), { level: 3, accuracy: 95 })
})
