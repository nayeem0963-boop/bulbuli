import test from 'node:test'
import assert from 'node:assert/strict'
import { displayTime, elapsedMinutes, elapsedOptions, elapsedPractice, elapsedSegments } from './elapsed.js'

test('split jumps preserve the duration across an hour and the 12-hour display boundary', () => {
  assert.deepEqual(elapsedSegments({ start: 230, end: 255 }), [10, 15])
  assert.deepEqual(elapsedSegments({ start: 230, end: 240 }), [10])
  assert.deepEqual(elapsedSegments({ start: 715, end: 735 }), [5, 15])
  assert.equal(displayTime(715), '11:55')
  assert.equal(displayTime(720), '12:00')
  assert.equal(displayTime(735), '12:15')
})

test('seeded decks have varied durations with exact sums and distinct available answers', () => {
  for (const random of [() => 0, () => 0.99999]) {
    const deck = elapsedPractice(random)
    assert.deepEqual(deck, elapsedPractice(random))
    assert.deepEqual(deck.map(elapsedMinutes), [25, 30, 20, 15])
    for (const problem of deck) {
      const duration = elapsedMinutes(problem)
      assert.equal(elapsedSegments(problem).reduce((sum, item) => sum + item, 0), duration)
      assert.equal(new Set(elapsedOptions(problem)).size, 3)
      assert.ok(elapsedOptions(problem).includes(duration))
    }
  }
})
