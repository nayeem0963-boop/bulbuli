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
