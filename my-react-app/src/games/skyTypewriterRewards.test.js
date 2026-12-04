import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateSkyTypewriterXp } from './skyTypewriterRewards.js'

test('XP reward combines score, completed words, and high-accuracy bonus', () => {
  assert.equal(calculateSkyTypewriterXp({ score: 120, wordsTyped: 5, accuracy: 95 }), 32)
  assert.equal(calculateSkyTypewriterXp({ score: 120, wordsTyped: 5, accuracy: 89 }), 22)
})

test('XP reward clamps invalid and out-of-range summary values', () => {
  assert.equal(calculateSkyTypewriterXp({ score: -10, wordsTyped: -2, accuracy: 110 }), 0)
  assert.equal(calculateSkyTypewriterXp({ score: Number.NaN, wordsTyped: Number.NaN, accuracy: Number.NaN }), 0)
})

test('a victory adds the finishing bonus', () => {
  assert.equal(calculateSkyTypewriterXp({ score: 120, wordsTyped: 5, accuracy: 95, won: true }), 57)
})

test('Free Practice earns a quarter of the XP, capped, and Challenge is unchanged', () => {
  assert.equal(calculateSkyTypewriterXp({ score: 120, wordsTyped: 5, accuracy: 95, practice: true }), 8) // 32 / 4
  assert.equal(calculateSkyTypewriterXp({ score: 120, wordsTyped: 5, accuracy: 95, practice: false }), 32)
  assert.equal(calculateSkyTypewriterXp({ score: 5000, wordsTyped: 500, accuracy: 100, practice: true }), 30)
  assert.equal(calculateSkyTypewriterXp({ score: 0, wordsTyped: 0, practice: true }), 0)
})
