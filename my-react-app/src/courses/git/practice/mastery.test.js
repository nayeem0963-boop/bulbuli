import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  MASTERY_STORAGE_KEY,
  createEmptyMastery,
  getCommandMastery,
  getMistakeQuestions,
  getSkillMastery,
  loadMastery,
  recordCommandAttempt,
  recordDailyPracticeStart,
  recordHintUse,
  recordQuestionAttempt,
  saveMastery,
  selectReviewQuestions,
  setResumeQuestion,
} from './mastery.js'

function memoryStorage(initialValue = null) {
  let value = initialValue
  return {
    getItem: () => value,
    setItem: (key, next) => {
      assert.equal(key, MASTERY_STORAGE_KEY)
      value = next
    },
  }
}

test('mastery loads and saves a versioned local record without external services', () => {
  const storage = memoryStorage()
  const loaded = loadMastery(storage)
  assert.equal(loaded.status, 'empty')
  assert.equal(loaded.canWrite, true)
  loaded.mastery.resumeQuestionId = 'git-1-01'
  assert.equal(saveMastery(storage, loaded.mastery).ok, true)
  const restored = loadMastery(storage)
  assert.equal(restored.status, 'loaded')
  assert.equal(restored.mastery.resumeQuestionId, 'git-1-01')
  assert.equal(restored.mastery.version, 1)
})

test('unreadable or unsupported saved data is preserved rather than silently overwritten', () => {
  const storage = memoryStorage('{broken')
  const loaded = loadMastery(storage)
  assert.equal(loaded.status, 'invalid')
  assert.equal(loaded.canWrite, false)
  assert.match(loaded.message, /left unchanged/)
  assert.equal(storage.getItem(), '{broken')
  const invalidSchema = loadMastery(memoryStorage(JSON.stringify({ version: 99 })))
  assert.equal(invalidSchema.status, 'invalid')
  assert.equal(invalidSchema.canWrite, false)
})

test('browser storage read and write failures are returned explicitly', () => {
  const unavailable = loadMastery({
    getItem: () => { throw new Error('blocked') },
    setItem: () => {},
  })
  assert.equal(unavailable.status, 'unavailable')
  assert.equal(unavailable.canWrite, false)
  assert.match(unavailable.message, /could not be read/)

  const failedSave = saveMastery({ setItem: () => { throw new Error('quota') } }, createEmptyMastery())
  assert.equal(failedSave.ok, false)
  assert.match(failedSave.error.message, /quota/)
})

test('question and command attempts update separate skill and command mastery', () => {
  const mastery = createEmptyMastery()
  const question = { id: 'git-1-01', topic: 'Version Control' }
  const command = { id: 'inspect-status', skill: 'Working tree inspection' }
  recordQuestionAttempt(mastery, question, false, '2026-01-01T00:00:00.000Z')
  recordHintUse(mastery, question.id)
  recordQuestionAttempt(mastery, question, true, '2026-01-02T00:00:00.000Z')
  recordCommandAttempt(mastery, command, false, '2026-01-03T00:00:00.000Z')
  recordCommandAttempt(mastery, command, true, '2026-01-04T00:00:00.000Z')

  assert.deepEqual(mastery.questions['git-1-01'], {
    attempts: 2,
    correct: 1,
    incorrect: 1,
    hints: 1,
    lastAttemptedAt: '2026-01-02T00:00:00.000Z',
    lastMissedAt: '2026-01-01T00:00:00.000Z',
  })
  assert.equal(getSkillMastery(mastery)[0].skill, 'Version Control')
  assert.equal(getSkillMastery(mastery)[0].accuracy, 50)
  assert.equal(getCommandMastery([command], mastery)[0].accuracy, 50)
  assert.equal(getMistakeQuestions([question], mastery)[0].incorrect, 1)
  assert.equal(getMistakeQuestions([{ id: 'other' }], mastery).length, 0)
})

test('daily review prioritizes missed questions and weak skills, then resumes course order', () => {
  const mastery = createEmptyMastery()
  const questions = [
    { id: 'q-1', topic: 'Branches' },
    { id: 'q-2', topic: 'Conflicts' },
    { id: 'q-3', topic: 'Status' },
    { id: 'q-4', topic: 'Branches' },
  ]
  recordQuestionAttempt(mastery, questions[1], false, '2026-02-01T00:00:00.000Z')
  recordQuestionAttempt(mastery, questions[2], true, '2026-02-02T00:00:00.000Z')

  assert.equal(selectReviewQuestions(questions, mastery, 1)[0].id, 'q-2')
  setResumeQuestion(mastery, 'q-3')
  assert.deepEqual(
    selectReviewQuestions(questions, createEmptyMastery(), 2, mastery.resumeQuestionId).map((question) => question.id),
    ['q-3', 'q-4'],
  )
  recordDailyPracticeStart(mastery, '2026-02-03')
  assert.equal(mastery.dailyPractice.lastStartedDate, '2026-02-03')
})
