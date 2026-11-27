import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HABITATS, MODES } from './content.js'
import { answerDiscovery, INITIAL_WEATHER, nextDiscovery, rewards, startDiscovery, weatherAnswer, weatherStages } from './engine.js'

test('weather model progresses from evaporation to clouds and rain', () => {
  assert.deepEqual(weatherStages(INITIAL_WEATHER), { vapour: false, cloud: false, rain: false })
  const warm = { ...INITIAL_WEATHER, sun: true }
  assert.equal(weatherAnswer(0, warm), true)
  assert.equal(weatherAnswer(1, warm), false)
  const cloud = { ...warm, cool: true }
  assert.equal(weatherAnswer(1, cloud), true)
  assert.equal(weatherAnswer(2, cloud), false)
  assert.equal(weatherAnswer(2, { ...cloud, drops: true }), true)
  assert.equal(weatherAnswer(2, { ...cloud, sun: false, drops: true }), false)
})

test('each lab has short, bilingual discoveries with valid answers and facts', () => {
  for (const [mode, lab] of Object.entries(MODES)) {
    assert.ok(lab.steps.length >= 3 && lab.steps.length <= 5, mode)
    for (const step of lab.steps) {
      for (const lang of ['en', 'bn']) {
        assert.ok(step.question[lang] && step.fact[lang], `${mode}: ${lang}`)
      }
      if (mode !== 'weather') assert.equal((step.options ?? HABITATS).filter((option) => option.id === step.answer).length, 1)
    }
  }
})

test('wrong answers allow retry, and each solved step advances only once', () => {
  let round = startDiscovery('solar')
  assert.equal(nextDiscovery(round), round)
  round = answerDiscovery(round, false)
  assert.equal(round.mistakes, 1)
  round = answerDiscovery(round, true)
  assert.equal(answerDiscovery(round, false), round)
  round = nextDiscovery(round)
  assert.equal(round.step, 1)
  for (let i = 1; i < MODES.solar.steps.length; i++) {
    round = nextDiscovery(answerDiscovery(round, true))
  }
  assert.equal(round.finished, true)
  assert.equal(nextDiscovery(round), round)
  assert.deepEqual(rewards(round.mistakes, MODES.solar.steps.length), { stars: 2, xp: 50 })
})
