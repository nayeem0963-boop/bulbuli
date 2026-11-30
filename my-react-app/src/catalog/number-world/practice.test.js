import test from 'node:test'
import assert from 'node:assert/strict'
import { LEVELS, MODES, SKILLS, generatePractice, practiceAnswer, practiceOptions, scoreAnswer, beginPractice, submitPractice, advancePractice, practiceResults } from './practice.js'
import { PRACTICE_TEXT } from './practiceText.js'

function seeded(initial) {
  let value = initial
  return () => (value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 2 ** 32
}

test('all options balance four skills, preserve bounds and generate reproducible nonduplicate sessions', () => {
  for (const level of LEVELS) {
    for (const mode of MODES) {
      const rounds = mode === 'guided' ? 2 : 3
      const sessions = new Set()
      for (let seed = 0; seed < 40; seed += 1) {
        const questions = generatePractice(level, mode, seeded(seed))
        assert.deepEqual(questions, generatePractice(level, mode, seeded(seed)))
        assert.equal(questions.length, rounds * 4)
        assert.equal(new Set(questions.map(JSON.stringify)).size, questions.length)
        for (const skill of Object.keys(SKILLS)) assert.equal(questions.filter((q) => q.skill === skill).length, rounds)
        for (const [index, question] of questions.entries()) {
          assert.notEqual(questions[index - 1]?.skill, question.skill)
          assert.equal(question.skillId, SKILLS[question.skill].id)
          assert.ok(scoreAnswer(question, practiceAnswer(question)))
          assert.equal(scoreAnswer(question, null), false)
          if (question.skill === 'place') assert.ok(question.value >= 0 && question.value <= (level === 'mixed' ? 999 : 99))
          if (question.kind === 'count') assert.ok(question.value >= 0 && question.value <= 10)
          if (question.kind === 'compare' && level === 'foundation') assert.ok(Math.max(...question.values) <= 12)
          if (question.kind === 'order') assert.equal(new Set(question.values).size, question.values.length)
          if (question.kind === 'move') assert.ok(practiceAnswer(question) >= 0 && practiceAnswer(question) <= 20)
        }
        if (level === 'growing' && mode === 'independent') {
          assert.deepEqual(questions.filter((q) => q.kind === 'move').map((q) => Math.sign(q.delta)).sort(), [-1, 1])
        }
        sessions.add(JSON.stringify(questions))
      }
      assert.ok(sessions.size > 1)
    }
  }
  assert.throws(() => generatePractice('unknown', 'guided'), RangeError)
})

test('guided retries preserve first attempts, record eventual success and only advance after correct feedback', () => {
  const questions = generatePractice('foundation', 'guided', seeded(4))
  const right = practiceAnswer(questions[0])
  const fresh = beginPractice(questions, 'guided')
  const missed = submitPractice(fresh, 'wrong')
  assert.equal(missed.feedback, 'hint')
  assert.equal(missed.results.length, 0)
  assert.equal(advancePractice(missed), missed)
  const corrected = submitPractice(missed, right)
  assert.equal(corrected.feedback, 'correct')
  assert.deepEqual(corrected.results[0].first, { response: 'wrong', correct: false })
  assert.equal(corrected.results[0].correct, true)
  const advanced = advancePractice(corrected)
  assert.equal(advanced.index, 1)
  assert.equal(advanced.feedback, null)
  assert.equal(advanced.first, null)
  assert.deepEqual(beginPractice(questions, 'guided'), fresh)
})

test('independent sessions defer feedback and recommend lessons only for observed first-attempt errors', () => {
  const questions = generatePractice('mixed', 'independent', seeded(9))
  let session = beginPractice(questions, 'independent')
  for (const question of questions) {
    session = submitPractice(session, question.skill === 'count' ? 'wrong' : practiceAnswer(question))
    assert.equal(session.feedback, null)
  }
  const summary = practiceResults(session.results)
  assert.equal(session.index, 12)
  assert.equal(summary.first, 9)
  assert.equal(summary.eventual, 9)
  assert.equal(summary.accuracy, 75)
  assert.deepEqual(summary.recommendations.map(({ lesson }) => lesson), ['counting'])
  assert.equal(summary.skills.find(({ skill }) => skill === 'count').first, 0)
  assert.equal(practiceResults([]).recommendations.length, 0)
  assert.equal(beginPractice(generatePractice('growing', 'guided', seeded(9)), 'guided').results.length, 0)
})

test('both locales describe every option, mode and recommendation using standard digits', () => {
  assert.deepEqual(Object.keys(PRACTICE_TEXT.en), Object.keys(PRACTICE_TEXT.bn))
  for (const copy of Object.values(PRACTICE_TEXT)) {
    for (const level of LEVELS) assert.ok(copy.levels[level].every(Boolean))
    for (const mode of MODES) assert.ok(copy.modes[mode])
    for (const skill of Object.keys(SKILLS)) assert.ok(copy.skills[skill] && copy.lessons[skill])
    assert.doesNotMatch(copy.summary(12, 9, 75), /[০-৯]/u)
  }
})

test('rendered choice sets contain exactly one correct option, through zero and upper bounds', () => {
  const count = (value) => ({ skill: 'count', kind: 'count', value })
  const expanded = (value) => ({ skill: 'place', kind: 'expanded', value })
  const compare = (values) => ({ skill: 'compare', kind: 'compare', values })
  const questions = [
    ...Array.from({ length: 11 }, (_, value) => count(value)),
    ...Array.from({ length: 1000 }, (_, value) => expanded(value)),
    compare([0, 0]), compare([10, 9]), compare([99, 999]),
  ]
  for (const question of questions) {
    const options = practiceOptions(question)
    assert.equal(options.length, question.kind === 'compare' ? 3 : 4)
    assert.equal(new Set(options).size, options.length)
    assert.equal(options.filter((option) => scoreAnswer(question, option)).length, 1)
  }
})

test('zero feedback describes an empty basket and progress copy names completed questions', () => {
  const { en, bn } = PRACTICE_TEXT
  assert.match(en.countExplanation(0), /no apples.*0/)
  assert.match(bn.countExplanation(0), /কোনো আপেল নেই.*0/)
  assert.match(en.completed(0, 8), /0 of 8 questions completed/)
  assert.match(bn.completed(0, 8), /8.*0.*শেষ/)
})
