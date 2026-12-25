import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LEVELS } from './content.js'
import { KEY_QUEST_TEXT } from './text.js'
import { buildKeyDrill, buildPrompt, DIFFICULTY_STAGES, difficultyForPerformance, fingerFor, finishRound, getDurationRecord, isLessonComplete, isLevelUnlocked, isNewBest, isNewDurationBest, levelCount, mergeKeyStats, MODES, normalizeKeyStats, normalizeSpeedRecords, roundStats, SPEED_DURATIONS, startKeyDrill, startRound, typeCharacter, updateDurationRecord, weakKeysFromStats } from './engine.js'

test('wrong keys do not advance and correct keys build a streak', () => {
  let round = { ...startRound('home', 1000), prompt: 'a s d f' }
  round = typeCharacter(round, 'x', 1100)
  assert.equal(round.position, 0)
  assert.equal(round.mistakes, 1)
  round = typeCharacter(round, 'A', 1200)
  round = typeCharacter(round, ' ', 1300)
  assert.equal(round.position, 2)
  assert.equal(round.streak, 2)
  assert.equal(roundStats(round, 1300).accuracy, 67)
})

test('completion computes rewards once and counts only complete words', () => {
  let round = startRound('words', 0, 0, Math.random, null)
  const prompt = round.prompt
  for (const character of prompt) round = typeCharacter(round, character, 60000)
  const stats = roundStats(round, 60000)
  assert.equal(round.finishedAt, 60000)
  assert.equal(stats.words, 5)
  assert.equal(stats.wpm, Math.round(prompt.length / 5))
  assert.equal(stats.stars, 3)
  assert.equal(stats.xp, prompt.length + 15)
  assert.equal(typeCharacter(round, 'x', 70000), round)
  const partial = { ...startRound('words', 0, 0, Math.random, null), position: 2 }
  assert.equal(roundStats(partial, 1000).words, 0)
})

test('prompts are randomized and each home row level only uses its own keys', () => {
  const seen = new Set(Array.from({ length: 12 }, () => buildPrompt('home', 0)))
  assert.ok(seen.size > 1)
  assert.equal(levelCount('home'), 11)
  assert.deepEqual(LEVELS.home.slice(0, 5).map(({ id }) => id), ['asdf', 'jkl', 'home', 'combos', 'words'])
  const allowed = ['asdf ', 'jkl; ', 'asdfjkl; ', 'asdfjkl; ', null, 'qweruiop ', 'qweruiopasdfghjkl; ', null, 'zxcvbnm ', 'qweruiopasdfghjkl;zxcvbnm ', 'qweruiopasdfghjkl;zxcvbnm ']
  allowed.forEach((keys, level) => {
    if (keys) for (let i = 0; i < 20; i += 1) assert.ok([...buildPrompt('home', level)].every((c) => keys.includes(c)))
  })
  LEVELS.home.forEach((lesson, index) => {
    const prompt = buildPrompt('home', index, () => 0.4)
    assert.ok(prompt.length > 0, `${lesson.id} has a playable prompt`)
    if (lesson.kind === 'words') {
      assert.ok(prompt.split(' ').every((word) => lesson.pool.includes(word)))
    } else {
      assert.ok([...prompt].every((character) => character === ' ' || lesson.pool.includes(character)))
    }
  })
  for (const word of buildPrompt('home', 4).split(' ')) assert.ok([...word].every((c) => 'asdfghjkl'.includes(c)))
  for (const word of buildPrompt('home', 7).split(' ')) assert.ok([...word].every((c) => 'qweruiopasdfghjkl;'.includes(c)))
  assert.ok([...buildPrompt('home', 8)].every((c) => 'zxcvbnm '.includes(c)))
  for (const language of ['en', 'bn']) {
    assert.equal(KEY_QUEST_TEXT[language].levels.home.length, 11)
    assert.ok(KEY_QUEST_TEXT[language].homePosition)
    assert.ok(KEY_QUEST_TEXT[language].drills)
  }
  assert.ok(buildPrompt('words', 3).split(' ').every((word) => word.length >= 5))
})

test('the 60-second challenge refills prompts and runs the full minute', () => {
  let round = startRound('speed', 0)
  const first = round.prompt
  for (const character of first) round = typeCharacter(round, character, 10000)
  assert.equal(round.finishedAt, null)
  assert.notEqual(round.prompt, first)
  assert.equal(round.position, 0)
  assert.equal(roundStats(round, 30000).words, first.split(' ').length)
  for (const character of round.prompt) round = typeCharacter(round, character, 30000)
  assert.equal(round.finishedAt, null)
  const end = typeCharacter(round, 'x', 61000)
  assert.equal(end.finishedAt, 60000)
  const stats = roundStats(end, 61000)
  assert.equal(stats.accuracy, 100)
  assert.ok(stats.wpm > 0)
})

test('lessons unlock after two stars and only speed records a personal best', () => {
  assert.equal(isLevelUnlocked({}, 'home', 0), true)
  assert.equal(isLevelUnlocked({ 'home-0': 1 }, 'home', 1), false)
  assert.equal(isLevelUnlocked({ 'home-0': 2 }, 'home', 1), true)
  assert.equal(isNewBest(20, { wpm: 25 }, 'speed'), true)
  assert.equal(isNewBest(25, { wpm: 25 }, 'speed'), false)
  assert.equal(isNewBest(undefined, { wpm: 0 }, 'speed'), false)
  assert.equal(isNewBest(0, { wpm: 30 }, 'home'), false)
  let round = startRound('home', 0, 1, Math.random, null)
  for (const character of round.prompt) round = typeCharacter(round, character, 5000)
  round = finishRound(round, 5001)
  assert.equal(isLessonComplete(round), true)
})

test('all eleven home lessons preserve the original progress slots and gate new lessons in order', () => {
  const oldLessonIds = ['asdf', 'jkl', 'home', 'combos', 'words']
  assert.deepEqual(LEVELS.home.slice(0, 5).map(({ id }) => id), oldLessonIds)
  const oldProgress = { 'home-0': 3, 'home-1': 2, 'home-2': 2, 'home-3': 3, 'home-4': 2 }
  assert.equal(isLevelUnlocked(oldProgress, 'home', 5), true)
  assert.equal(isLevelUnlocked(oldProgress, 'home', 6), false)
  assert.equal(isLevelUnlocked({ ...oldProgress, 'home-5': 1 }, 'home', 6), false)
  assert.equal(isLevelUnlocked({ ...oldProgress, 'home-5': 2 }, 'home', 6), true)
  assert.equal(isLevelUnlocked(oldProgress, 'home', 10), false)
  assert.equal(isLevelUnlocked({ ...oldProgress, 'home-8': 3 }, 'home', 10), false)
  assert.equal(isLevelUnlocked({ ...oldProgress, 'home-9': 2 }, 'home', 10), true)
})

test('timed rounds stop at the deadline and empty rounds earn nothing', () => {
  const round = startRound('speed', 1000)
  const expired = typeCharacter(round, 't', 61000)
  assert.equal(expired.position, 0)
  assert.equal(expired.finishedAt, 61000)
  assert.equal(roundStats(expired, 62000).xp, 0)
  assert.equal(finishRound(expired, 70000), expired)
})

test('home row and space have the correct finger guide', () => {
  const homeRow = { a: 'leftPinky', s: 'leftRing', d: 'leftMiddle', f: 'leftIndex', j: 'rightIndex', k: 'rightMiddle', l: 'rightRing', ';': 'rightPinky' }
  for (const [key, finger] of Object.entries(homeRow)) assert.equal(fingerFor(key), finger)
  assert.equal(fingerFor(' '), 'thumbs')
  assert.equal(fingerFor('F'), 'leftIndex')
  assert.equal(fingerFor('q'), 'leftPinky')
  assert.equal(fingerFor('t'), 'leftIndex')
  assert.equal(fingerFor('y'), 'rightIndex')
  assert.equal(fingerFor('/'), 'rightPinky')
})

test('finite key drills validate keys and lengths and award no progression', () => {
  assert.equal(buildKeyDrill('fj', 8, () => 0, 'alternate'), 'fjfjfjfj')
  assert.throws(() => buildKeyDrill('f?', 6), RangeError)
  assert.throws(() => buildKeyDrill('fj', 13), RangeError)
  let round = startKeyDrill({ id: 'index-alternate', keys: 'fj', length: 4, strategy: 'alternate', now: 0 })
  for (const character of round.prompt) round = typeCharacter(round, character, 100)
  assert.notEqual(round.finishedAt, null)
  assert.equal(isLessonComplete(round), false)
  const stats = roundStats(round, round.finishedAt)
  assert.equal(stats.xp, 0)
  assert.equal(stats.stars, 0)
  assert.equal(stats.keyStats.f.correct, 2)
  assert.equal(stats.keyStats.j.correct, 2)
})

test('wrong key attempts are counted for the expected key and weak stats stay bounded', () => {
  let round = startKeyDrill({ id: 'left-index', keys: 'f', length: 4, now: 0 })
  round = typeCharacter(round, 'x', 10)
  round = typeCharacter(round, 'f', 20)
  assert.deepEqual(roundStats(round, 20).keyStats.f, { attempts: 2, correct: 1 })
  const merged = mergeKeyStats({ version: 1, keys: { f: { attempts: 2, correct: 1 } } }, { f: { attempts: 2, correct: 0 }, j: { attempts: 8, correct: 8 } })
  assert.deepEqual(weakKeysFromStats(merged), ['f'])
  assert.deepEqual(normalizeKeyStats({ version: 8, keys: { f: { attempts: 50, correct: 20 } } }), { version: 1, keys: {} })
  assert.equal(mergeKeyStats({}, { f: { attempts: 999999, correct: 999999 } }).keys.f.attempts, 100000)
})

test('weak-key stats survive a saved progress round trip and malformed records are sanitized', () => {
  const keySkills = mergeKeyStats({}, { f: { attempts: 10, correct: 4 }, j: { attempts: 8, correct: 8 } })
  const storedProgress = JSON.parse(JSON.stringify({ games: { 'key-quest': { keySkills } } }))
  const restored = normalizeKeyStats(storedProgress.games['key-quest'].keySkills)
  assert.deepEqual(weakKeysFromStats(restored), ['f'])
  assert.deepEqual(normalizeKeyStats({
    version: 1,
    keys: {
      f: { attempts: '6', correct: '3' },
      a: { attempts: -4, correct: 2 },
      s: { attempts: Infinity, correct: NaN },
      '?': { attempts: 12, correct: 10 },
    },
  }), { version: 1, keys: { f: { attempts: 6, correct: 3 }, s: { attempts: 100000, correct: 0 } } })
})

test('the first five word lesson ids and pools remain backward compatible; new lessons unlock in sequence', () => {
  const original = [
    ['first', 'cat sun dog red big hat cup run bed map fox hop box jam van pet'],
    ['second', 'star book play tree fish moon jump rain frog kite blue sing nest warm cake drum'],
    ['third', 'learn bird happy green water smile cloud house puppy quick music thank light dream brave magic'],
    ['fourth', 'friend school garden planet rabbit yellow little bright family winter puzzle flower wonder kitten basket picnic'],
    ['fifth', 'adventure keyboard together sunshine remember kindness triangle yesterday beautiful discovery wonderful important'],
  ]
  assert.deepEqual(LEVELS.words.slice(0, 5).map(({ id, pool }) => [id, pool.join(' ')]), original)
  assert.deepEqual(LEVELS.words.slice(5).map(({ id }) => id), ['sentence-builder', 'story-adventure'])
  assert.equal(levelCount('words'), 7)
  const oldSave = { 'words-0': 3, 'words-1': 2, 'words-2': 2, 'words-3': 2, 'words-4': 2 }
  assert.equal(isLevelUnlocked(oldSave, 'words', 5), true)
  assert.equal(isLevelUnlocked(oldSave, 'words', 6), false)
  assert.equal(isLevelUnlocked({ ...oldSave, 'words-5': 2 }, 'words', 6), true)
})

test('word review biases missed words, cools down recent words, and sanitizes malformed session data', () => {
  const pool = LEVELS.words[0].pool
  const prior = buildPrompt('words', 0, () => 0, '', { recentWords: [], wordMistakes: {} })
  const next = buildPrompt('words', 0, () => 0, prior, { recentWords: prior.split(' '), wordMistakes: { dog: 4 } })
  assert.equal(next.split(' ').length, 5)
  assert.equal(new Set(next.split(' ')).size, 5)
  assert.ok(next.split(' ').includes('dog'))
  assert.ok(next.split(' ').every((word) => pool.includes(word)))
  assert.notEqual(next, prior)
  assert.equal(buildPrompt('words', 0, () => 0, '', { recentWords: 'bad data', wordMistakes: null }).split(' ').length, 5)
  let round = startRound('words', 0, 0, () => 0)
  const expectedWord = round.prompt.split(' ')[0]
  round = typeCharacter(round, round.prompt[0] === 'a' ? 'z' : 'a', 100)
  assert.equal(round.wordMistakes[expectedWord], 1)
})

test('sentence and story lessons contain real prompts, progress in order, and accept punctuation', () => {
  const first = buildPrompt('words', 5, () => 0)
  assert.match(first, /^[A-Z].*[.!?]$/)
  let round = startRound('words', 0, 5, () => 0)
  assert.equal(round.prompt, first)
  for (let index = 0; index < first.length; index += 1) round = typeCharacter(round, first[index], 500 + index * 100)
  assert.equal(round.bankedPrompts, 1)
  assert.equal(round.prompt, LEVELS.words[5].pool[1])
  assert.equal(round.position, 0)

  const story = buildPrompt('words', 6)
  assert.ok((story.match(/[.!?]/g) ?? []).length >= 2)
  let storyRound = startRound('words', 0, 6, Math.random, null)
  for (let index = 0; index < storyRound.prompt.length; index += 1) storyRound = typeCharacter(storyRound, storyRound.prompt[index], 500 + index * 100)
  assert.equal(storyRound.finishedAt, 500 + (story.length - 1) * 100)
  assert.equal(roundStats(storyRound, storyRound.finishedAt).completedPrompts, 1)
  const storyStats = roundStats(storyRound, storyRound.finishedAt)
  assert.equal(storyStats.words, story.split(/\s+/).length)
  assert.equal(storyStats.stars, 3)
  assert.equal(storyStats.xp, story.length + 15)
})

test('new word lesson guidance is localized in English and Bangla', () => {
  for (const language of ['en', 'bn']) {
    const text = KEY_QUEST_TEXT[language]
    assert.equal(text.levels.words.length, 7)
    assert.ok(text.sentenceGoal)
    assert.ok(text.storyGoal)
    assert.ok(text.meaningButton)
    assert.ok(text.speakWord)
    assert.ok(text.sentencesCompleted)
    assert.ok(text.storiesCompleted)
    assert.ok(text.quickChallenge)
    assert.ok(text.difficultyStages.warmup)
    assert.ok(text.difficultyStages.growing)
    assert.ok(text.difficultyStages.master)
    assert.ok(text.elapsedRemaining)
    assert.ok(text.suggestedChallenge)
  }
})

test('Speed Challenge keeps all six durations and finishes exactly at each deadline', () => {
  assert.deepEqual(SPEED_DURATIONS, [60, 180, 300, 600, 900, 1800])
  for (const seconds of SPEED_DURATIONS) {
    const round = startRound('speed', 1000, 0, () => 0, seconds)
    assert.equal(round.durationSeconds, seconds)
    const expired = typeCharacter(round, round.prompt[0], 1000 + seconds * 1000)
    assert.equal(expired.finishedAt, 1000 + seconds * 1000)
    assert.equal(expired.position, 0)
  }
  assert.equal(MODES.speed.seconds, 60, 'the existing one-minute default is retained')
})

test('difficulty uses sustained speed and accuracy, eases down after repeated low accuracy, and stays capped', () => {
  const quick = [{ wpm: 200, accuracy: 99 }]
  assert.equal(difficultyForPerformance(quick, 1), 1, 'one fast prompt is not enough')
  assert.equal(difficultyForPerformance([{ wpm: 35, accuracy: 80 }, { wpm: 35, accuracy: 80 }, { wpm: 35, accuracy: 80 }], 1), 1, 'speed cannot offset poor accuracy')
  assert.equal(difficultyForPerformance(Array(3).fill({ wpm: 25, accuracy: 97 }), 1), 2)
  assert.equal(difficultyForPerformance(Array(4).fill({ wpm: 40, accuracy: 98 }), 2), 3)
  assert.equal(difficultyForPerformance(Array(4).fill({ wpm: 100, accuracy: 99 }), 3), 3)
  assert.equal(difficultyForPerformance(Array(3).fill({ wpm: 12, accuracy: 70 }), 3), 2)
  assert.equal(difficultyForPerformance(null, 2), 2)
  assert.equal(difficultyForPerformance([{ wpm: Infinity, accuracy: 99 }, { wpm: 'fast', accuracy: 90 }], 2), 2)
  assert.deepEqual(DIFFICULTY_STAGES, { 1: 'warmup', 2: 'growing', 3: 'master' })
})

test('adaptive Speed prompts move only through reviewed word, sentence, and story content', () => {
  assert.match(buildPrompt('speed', 0, () => 0, '', { difficultyStage: 1 }), /^[a-z ]+$/)
  assert.match(buildPrompt('speed', 0, () => 0, '', { difficultyStage: 2 }), /^[A-Z].*[.!?]$/)
  assert.ok((buildPrompt('speed', 0, () => 0, '', { difficultyStage: 3 }).match(/[.!?]/g) ?? []).length >= 2)
  let round = startRound('speed', 0, 0, () => 0, 60)
  for (let promptIndex = 0; promptIndex < 3; promptIndex += 1) {
    const prompt = round.prompt
    for (let index = 0; index < prompt.length; index += 1) round = typeCharacter(round, prompt[index], 100 + (promptIndex * prompt.length + index) * 5, () => 0)
  }
  assert.equal(round.difficultyStage, 2)
  assert.match(round.prompt, /^[A-Z].*[.!?]$/)
  assert.equal(round.highestDifficulty, 2)
})

test('duration personal records are isolated, preserve legacy bestWpm, and sanitize malformed data', () => {
  assert.deepEqual(normalizeSpeedRecords({ bestWpm: 150 }), { version: 1, records: {} }, 'an old cross-duration value is not assigned to a new duration')
  const first = updateDurationRecord({}, 60, { wpm: 45, accuracy: 98 }, '2026-11-28T00:00:00.000Z')
  const longer = updateDurationRecord(first, 1800, { wpm: 30, accuracy: 99 }, '2026-11-28T01:00:00.000Z')
  assert.equal(getDurationRecord(longer, 60).wpm, 45)
  assert.equal(getDurationRecord(longer, 1800).wpm, 30)
  assert.equal(isNewDurationBest(longer, 300, { wpm: 1 }), true)
  assert.equal(isNewDurationBest(longer, 60, { wpm: 44 }), false)
  assert.deepEqual(updateDurationRecord(longer, 60, { wpm: 44, accuracy: 70 }), longer)
  assert.equal(getDurationRecord(longer, 60).date, '2026-11-28T00:00:00.000Z')
  assert.equal(getDurationRecord(longer, 90), null)
  assert.deepEqual(normalizeSpeedRecords({ version: 1, records: {
    60: { wpm: 55, accuracy: 96, date: 'not a date' },
    180: { wpm: -3, accuracy: 80 },
    300: { wpm: 80, accuracy: 140 },
    900: { wpm: 'fast', accuracy: 95 },
  } }), { version: 1, records: { 60: { wpm: 55, accuracy: 96, date: null } } })
})

test('one-minute Speed rewards retain the existing character, accuracy, star, and XP formula', () => {
  let round = startRound('speed', 0, 0, () => 0, 60)
  round = { ...round, prompt: 'asdfg' }
  const prompt = round.prompt
  for (let index = 0; index < prompt.length; index += 1) round = typeCharacter(round, prompt[index], 100 + index * 500)
  round = finishRound(round, 60000)
  const stats = roundStats(round, round.finishedAt)
  assert.equal(stats.characters, 5)
  assert.equal(stats.mistakes, 0)
  assert.equal(stats.accuracy, 100)
  assert.equal(stats.stars, 3)
  assert.equal(stats.xp, 20)
})

test('home-row lessons only use keys the learner has already met', () => {
  for (const lesson of LEVELS.home) {
    for (const entry of [...lesson.pool]) {
      for (const key of entry) assert.ok(lesson.introduced.includes(key), `${lesson.id}: "${entry}" uses "${key}"`)
    }
  }
})
