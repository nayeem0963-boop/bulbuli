export const SYMBOLS = ['<', '=', '>']

export function compareNumbers(left, right) {
  return left === right ? '=' : left < right ? '<' : '>'
}

export function firstDifference(left, right) {
  for (const place of [100, 10, 1]) {
    const leftDigit = Math.floor(left / place) % 10
    const rightDigit = Math.floor(right / place) % 10
    if (leftDigit !== rightDigit) return { place, leftDigit, rightDigit }
  }
  return null
}

export function correctAnswer(question) {
  if (question.kind === 'compare') return compareNumbers(...question.values)
  const direction = question.descending ? -1 : 1
  return [...question.values].sort((a, b) => direction * (a - b))
}

export function isCorrectAnswer(question, answer) {
  const expected = correctAnswer(question)
  if (question.kind === 'compare') return answer === expected
  return Array.isArray(answer) && answer.length === expected.length
    && expected.every((value, index) => answer[index] === value)
}

const compare = (left, right, collection = false) => ({ kind: 'compare', values: [left, right], collection })
const order = (values, descending = false) => ({ kind: 'order', values, descending })

export const GUIDED = [
  compare(0, 5, true), compare(37, 32), compare(507, 570),
  compare(114, 114), order([14, 4, 9]), order([205, 250, 52], true),
]

export function createComparisonQuestions(random = Math.random) {
  const pick = (low, high) => low + Math.floor(random() * (high - low + 1))
  const flip = (a, b, collection) => random() < .5 ? compare(a, b, collection) : compare(b, a, collection)
  const tens = pick(1, 9) * 10
  const hundreds = pick(1, 9) * 100
  const first = pick(100, 700)
  const second = first + pick(1, 40)
  const third = second + pick(1, 45)
  const equality = pick(0, 999)
  const descending = random() < .5
  return [
    flip(pick(0, 5), pick(6, 12), true),
    flip(tens + pick(0, 4), tens + pick(5, 9)),
    compare(equality, equality),
    flip(hundreds + pick(0, 49), hundreds + pick(50, 99)),
    order(descending ? [first, third, second] : [third, first, second], descending),
  ]
}
