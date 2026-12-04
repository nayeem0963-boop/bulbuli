import assert from 'node:assert/strict'
import test from 'node:test'
import { DEFAULT_NAME, FEEDBACK_TYPES, MAX_MESSAGE, MAX_NAME, buildFeedbackRecord, feedbackStats } from './feedbackForm.js'

const valid = { name: 'Rafi', rating: 4, type: 'Bug Report', message: ' It froze ', userAgent: 'UA' }

test('a valid form becomes the row to insert', () => {
  assert.deepEqual(buildFeedbackRecord(valid), {
    ok: true,
    record: { user_name: 'Rafi', rating: 4, feedback_type: 'Bug Report', message: 'It froze', user_agent: 'UA' },
  })
})

test('the name is optional and defaults to Anonymous', () => {
  assert.equal(buildFeedbackRecord({ ...valid, name: '   ' }).record.user_name, DEFAULT_NAME)
  assert.equal(buildFeedbackRecord({ ...valid, name: undefined }).record.user_name, DEFAULT_NAME)
})

test('a rating from 1 to 5, a known type and a message are required', () => {
  for (const rating of [0, 6, 2.5, 'x', undefined, null]) assert.equal(buildFeedbackRecord({ ...valid, rating }).error, 'rating')
  assert.equal(buildFeedbackRecord({ ...valid, type: 'Spam' }).error, 'type')
  assert.equal(buildFeedbackRecord({ ...valid, message: '   ' }).error, 'message')
  assert.equal(buildFeedbackRecord().ok, false)
  assert.deepEqual(FEEDBACK_TYPES, ['General', 'Bug Report', 'Feature Suggestion'])
})

test('long values are cut to what the table accepts, and a missing user agent is null', () => {
  const record = buildFeedbackRecord({ ...valid, name: 'n'.repeat(99), message: 'm'.repeat(5000), userAgent: 'u'.repeat(999) }).record
  assert.equal(record.user_name.length, MAX_NAME)
  assert.equal(record.message.length, MAX_MESSAGE)
  assert.equal(record.user_agent.length, 300)
  assert.equal(buildFeedbackRecord({ ...valid, userAgent: '' }).record.user_agent, null)
})

test('stats count every star, average to one decimal and skip bad rows', () => {
  const rows = [{ rating: 5 }, { rating: 5 }, { rating: 4 }, { rating: 1 }, { rating: 9 }, { rating: 'x' }, null]
  assert.deepEqual(feedbackStats(rows), { total: 4, average: 3.8, breakdown: { 1: 1, 2: 0, 3: 0, 4: 1, 5: 2 } })
  assert.deepEqual(feedbackStats([]), { total: 0, average: 0, breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } })
  assert.equal(feedbackStats(undefined).total, 0)
})
