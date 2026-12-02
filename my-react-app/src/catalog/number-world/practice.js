import { createIndependentQuestions, isCountingAnswer } from '../counting/counting.js'
import { digitsFor, expectedAnswer, isPlaceAnswer, expandedForm, PLACES } from '../place-value/placeValue.js'
import { createComparisonQuestions, correctAnswer, isCorrectAnswer, SYMBOLS } from '../comparison/comparison.js'
import { createNumberLineQuestions, expectedNumber, isNumberLineAnswer } from '../number-lines/numberLines.js'

export const LEVELS = ['foundation', 'growing', 'mixed']
export const MODES = ['guided', 'independent']
export const SKILLS = {
  count: { id: 'count-collections', unitId: 'number.count-compare', lesson: 'counting' },
  place: { id: 'compose-place-values', unitId: 'number.place-value', lesson: 'place-value' },
  compare: { id: 'compare-order-numbers', unitId: 'number.count-compare', lesson: 'compare' },
  sequence: { id: 'number-line-patterns', unitId: 'algebra.pattern-equation', lesson: 'number-lines' },
}

function shuffle(items, random) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const next = Math.floor(random() * (index + 1))
    const value = result[next]
    result[next] = result[index]
    result[index] = value
  }
  return result
}

export function generatePractice(level, mode, random = Math.random) {
  if (!LEVELS.includes(level) || !MODES.includes(mode)) throw new RangeError('Unknown Number World practice option')
  const pick = (low, high) => low + Math.floor(random() * (high - low + 1))
  const foundation = level === 'foundation'
  const mixed = level === 'mixed'
  const count = createIndependentQuestions(random)
  const comparison = createComparisonQuestions(random)
  const sequence = createNumberLineQuestions(random)
  const pivot = mixed ? pick(100, 998) : pick(10, 98)
  const target = mixed ? 100 * pick(1, 3) + 10 * pick(0, 3) + pick(0, 4) : 10 * pick(1, 4) + pick(0, 4)
  const equal = foundation ? pick(0, 10) : pivot
  const orderStart = foundation ? pick(0, 5) : mixed ? pick(100, 800) : pick(10, 75)
  const ordered = [orderStart + 5, orderStart, orderStart + 2]
  const position = pick(0, 6)
  const size = foundation ? 1 : pick(0, 1) ? 2 : 5
  const forward = foundation || random() < .5
  const jumps = pick(1, 2)
  const movement = (right) => ({ kind: 'move', start: right ? position : 20, size, delta: right ? size : -size, jumps })

  const pools = {
    count: [0, count[0], count.find((value) => value > 5)].map((value) => ({ kind: 'count', value })),
    place: [
      { kind: 'build', value: target },
      { kind: 'digit-value', value: pivot, place: pick(mixed ? 0 : 1, 2) },
      { kind: 'expanded', value: pivot },
    ],
    compare: [
      foundation ? comparison[0] : comparison[mixed ? 3 : 1],
      { kind: 'compare', values: [equal, equal], collection: foundation },
      { kind: 'order', values: ordered, descending: !foundation && random() < .5 },
    ],
    sequence: [
      movement(forward),
      mixed ? sequence[4] : foundation ? { kind: 'missing', start: position, delta: 1, blank: 2 } : movement(!forward),
      mixed ? sequence[3] : foundation ? sequence[0] : sequence[5],
    ],
  }

  const rounds = mode === 'guided' ? 2 : 3
  const questions = []
  for (let round = 0; round < rounds; round += 1) {
    const skills = shuffle(Object.keys(SKILLS), random)
    if (questions.at(-1)?.skill === skills[0]) skills.push(skills.shift())
    for (const skill of skills) {
      const orderSlots = mode === 'guided' && !foundation
        ? { place: [0, 2], compare: mixed ? [0, 1] : [0, 2], sequence: mixed ? [1, 2] : [0, 2] }[skill]
        : null
      questions.push({ ...pools[skill][orderSlots?.[round] ?? round], skill, skillId: SKILLS[skill].id })
    }
  }
  return questions
}

export function practiceAnswer(question) {
  if (question.skill === 'count') return question.value
  if (question.skill === 'compare') return correctAnswer(question)
  if (question.skill === 'sequence') return expectedNumber(question)
  if (question.kind === 'digit-value') return digitsFor(question.value)[question.place] * PLACES[question.place]
  return expectedAnswer(question)
}

export function practiceOptions({ kind, value }) {
  if (kind === 'compare') return SYMBOLS
  if (kind === 'count') return [0, 1, 3, 7].map((offset) => (offset + value) % 11).sort((a, b) => a - b)
  if (kind === 'expanded') {
    return [0, 1, 10, 12].map((offset) => (offset + value) % 1000).sort((a, b) => a % 13 - b % 13).map(expandedForm)
  }
  return []
}

export function scoreAnswer(question, answer) {
  if (question.skill === 'count') return isCountingAnswer(question.value, answer)
  if (question.skill === 'compare') return isCorrectAnswer(question, answer)
  if (question.skill === 'sequence') return Number.isInteger(answer) && isNumberLineAnswer(question, String(answer))
  if (question.kind === 'digit-value') return answer === practiceAnswer(question)
  return isPlaceAnswer(question, answer)
}

export function beginPractice(questions, mode) {
  return { questions, mode, index: 0, first: null, feedback: null, results: [] }
}

export function submitPractice(session, response) {
  const question = session.questions[session.index]
  if (!question || session.feedback === 'correct') return session
  const correct = scoreAnswer(question, response)
  const first = session.first ?? { response, correct }
  if (session.mode === 'guided' && !correct) return { ...session, first, feedback: 'hint' }
  const results = [...session.results, { question, first, response, correct }]
  return session.mode === 'guided'
    ? { ...session, first, feedback: 'correct', results }
    : { ...session, index: session.index + 1, results }
}

export function advancePractice(session) {
  return session.feedback === 'correct'
    ? { ...session, index: session.index + 1, first: null, feedback: null }
    : session
}

export function practiceResults(results) {
  const skills = Object.entries(SKILLS).map(([skill, definition]) => {
    const rows = results.filter(({ question }) => question.skill === skill)
    return { skill, ...definition, total: rows.length, first: rows.filter((row) => row.first.correct).length }
  }).filter(({ total }) => total > 0)
  const first = skills.reduce((sum, skill) => sum + skill.first, 0)
  const total = results.length
  return {
    total, first, eventual: results.filter(({ correct }) => correct).length,
    accuracy: total ? Math.round(first * 100 / total) : 0,
    skills, recommendations: skills.filter((skill) => skill.first < skill.total),
  }
}
