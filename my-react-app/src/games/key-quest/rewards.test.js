import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guestRoundReward, normalizeSpeedBonusByUtcDay, roundRewardForPerformance } from './rewards.js'

test('character XP and the ordinary star bonus remain unchanged', () => {
  assert.deepEqual(roundRewardForPerformance(100, 0), {
    characters: 100, stars: 3, starBonusXp: 15, xp: 115,
  })
  assert.deepEqual(roundRewardForPerformance(100, 15), {
    characters: 100, stars: 2, starBonusXp: 10, xp: 110,
  })
})

test('guest Speed bonus is capped at 15 XP per UTC day across durations', () => {
  const rounds = [60, 180, 300, 600, 900, 1800].map((durationSeconds, index) => ({
    durationSeconds, stars: 3, characters: 20, mode: 'speed',
    finishedAt: Date.parse(`2026-11-28T0${index}:00:00Z`),
  }))
  let history = {}
  const awards = rounds.map((round) => {
    const result = guestRoundReward({ ...round, speedBonusByUtcDay: history })
    history = result.speedBonusByUtcDay
    return result
  })
  assert.deepEqual(awards.map(({ starBonusXp }) => starBonusXp), [15, 0, 0, 0, 0, 0])
  assert.deepEqual(awards.map(({ xp }) => xp), [35, 20, 20, 20, 20, 20])
  assert.equal(history['2026-11-28'], 15)
})

test('guest Speed allowance resets at UTC midnight and other modes are unchanged', () => {
  const history = { '2026-11-28': 15 }
  const nextDay = guestRoundReward({
    mode: 'speed', characters: 50, stars: 2, speedBonusByUtcDay: history,
    finishedAt: Date.parse('2026-11-29T00:00:00Z'),
  })
  assert.equal(nextDay.xp, 60)
  assert.equal(nextDay.starBonusXp, 10)
  assert.equal(nextDay.speedBonusByUtcDay['2026-11-29'], 10)

  const home = guestRoundReward({ mode: 'home', characters: 50, stars: 3, speedBonusByUtcDay: history, finishedAt: Date.now() })
  const words = guestRoundReward({ mode: 'words', characters: 50, stars: 2, speedBonusByUtcDay: history, finishedAt: Date.now() })
  assert.equal(home.xp, 65)
  assert.equal(words.xp, 60)
  assert.deepEqual(home.speedBonusByUtcDay, history)
})

test('malformed guest cap records are ignored and normalized records stay bounded', () => {
  const clean = normalizeSpeedBonusByUtcDay({
    nope: 15,
    '2026-02-30': 15,
    '2026-11-28': 999,
    '2026-11-27': -2,
    '2026-11-26': 'bad',
  })
  assert.deepEqual(clean, { '2026-11-27': 0, '2026-11-28': 15 })
})
