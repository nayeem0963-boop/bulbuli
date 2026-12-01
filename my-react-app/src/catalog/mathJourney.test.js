import test from 'node:test'
import assert from 'node:assert/strict'
import { MATH_PATH, nextMathLesson, recordMathLesson } from './mathJourney.js'
import { MATH_UNITS } from './mathAcademy.js'
import { MATH_PARENT_NOTES } from './mathParentNotes.js'

test('resume uses the latest unfinished lesson and moves to the next topic after review', () => {
  const fresh = { last: null, completed: [] }
  assert.equal(nextMathLesson(fresh), 'counting')
  const started = recordMathLesson(fresh, 'counting', false)
  assert.equal(nextMathLesson(started), 'counting')
  const finished = recordMathLesson(started, 'counting', true)
  assert.equal(nextMathLesson(finished), 'place-value')
  assert.deepEqual(finished.completed, ['counting'])
  assert.equal(recordMathLesson(finished, 'counting', true), finished)
  assert.equal(recordMathLesson(finished, 'number-world', true), finished)
  assert.equal(nextMathLesson(recordMathLesson(finished, 'exchange-a-ten', false)), 'exchange-a-ten')
})

test('all real lessons and bilingual parent notes are accounted for without adding curriculum nodes', () => {
  assert.deepEqual([...new Set(MATH_UNITS.flatMap((unit) => unit.lessons))].sort(), [...MATH_PATH].sort())
  assert.equal(MATH_UNITS.length, 12)
  for (const unit of MATH_UNITS) {
    const notes = MATH_PARENT_NOTES[unit.id]
    assert.equal(notes.length, 2)
    assert.ok(notes.every((locale) => locale.length === 2 && locale.every(Boolean)))
  }
})

test('stars are kept on the device and merged, so another tab never erases finished lessons', async () => {
  const { mergeJourneys, saveMathJourney } = await import('./mathJourney.js')
  const store = () => { const data = new Map(); return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), data } }
  const local = store()
  const session = store()
  globalThis.window = { localStorage: local, sessionStorage: session }
  try {
    saveMathJourney('p1', { last: 'counting', completed: ['counting'] })
    // a second tab that only knows about a different lesson saves later
    saveMathJourney('p1', { last: 'compare', completed: ['compare'] })
    const saved = JSON.parse(local.getItem('bulbuli.math-journey.v1.p1'))
    assert.deepEqual([...saved.completed].sort(), ['compare', 'counting'])
    assert.equal(saved.last, 'compare')
    assert.equal(session.data.size, 0, 'nothing is written to the tab-only store any more')
    assert.equal(local.getItem('bulbuli.math-journey.v1.someone-else'), null, 'progress is per player')
  } finally {
    delete globalThis.window
  }
  const a = { last: 'counting', completed: ['counting'] }
  assert.equal(mergeJourneys(a, { last: null, completed: [] }), a)
  assert.deepEqual(mergeJourneys({ last: null, completed: [] }, a), { last: 'counting', completed: ['counting'] })
  assert.deepEqual(mergeJourneys(a, { last: 'x', completed: ['compare', 'nonsense'] }).completed.sort(), ['compare', 'counting', 'nonsense'])
})
