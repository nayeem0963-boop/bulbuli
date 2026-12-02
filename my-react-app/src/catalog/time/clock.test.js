import test from 'node:test'
import assert from 'node:assert/strict'
import { clockChoices, clockHands, clockLabel, clockPractice } from './clock.js'

test('hands rotate at different rates and represent hour boundaries correctly', () => {
  assert.deepEqual(clockHands(230), { hourAngle: 115, minuteAngle: 300 })
  assert.deepEqual(clockHands(240), { hourAngle: 120, minuteAngle: 0 })
  assert.equal(clockLabel(0), '12:00')
  assert.equal(clockLabel(5), '12:05')
  assert.equal(clockLabel(715), '11:55')
})

test('every supported time has three distinct valid choices with one correct answer', () => {
  for (let time = 0; time < 720; time += 5) {
    const choices = clockChoices(time)
    assert.equal(new Set(choices).size, 3)
    assert.ok(choices.includes(time))
    assert.ok(choices.every((choice) => choice >= 0 && choice < 720 && choice % 5 === 0))
  }
})

test('seeded decks include on-the-hour and three varied minute positions', () => {
  for (const random of [() => 0, () => 0.9999]) {
    const deck = clockPractice(random)
    assert.deepEqual(deck, clockPractice(random))
    assert.deepEqual(deck.map((time) => time % 60), [0, 15, 30, 55])
    assert.ok(deck.every((time) => time >= 0 && time < 720))
  }
})
