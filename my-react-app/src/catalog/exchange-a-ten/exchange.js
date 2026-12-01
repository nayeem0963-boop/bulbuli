import { digitsFor, totalValue } from '../place-value/placeValue.js'

export const EXAMPLES = [
  { start: 32, remove: 7 }, { start: 40, remove: 6 }, { start: 53, remove: 8 }, { start: 302, remove: 7 },
]

export function tradeTen(blocks) {
  const [hundreds, tens, ones] = blocks
  return tens > 0 && ones < 10 ? [hundreds, tens - 1, ones + 10] : blocks
}

export function removeOnes(blocks, count) {
  const [hundreds, tens, ones] = blocks
  return Number.isInteger(count) && count > 0 && count <= ones ? [hundreds, tens, ones - count] : blocks
}

function tradeHundred([hundreds, tens, ones]) {
  return [hundreds - 1, tens + 10, ones]
}

export function exchangeModel({ start, remove }) {
  const original = digitsFor(start)
  const hundredsTrade = original[1] === 0 && original[0] > 0 ? tradeHundred(original) : null
  const tensTrade = tradeTen(hundredsTrade ?? original)
  return { original, hundredsTrade, tensTrade, result: removeOnes(tensTrade, remove) }
}

export function expectedAnswer({ start, remove, kind }) {
  if (kind === 'inverse') return start
  const { tensTrade, result } = exchangeModel({ start, remove })
  return kind === 'ones' ? tensTrade[2] : totalValue(result)
}

export const GUIDED = [
  { ...EXAMPLES[0], kind: 'ones' }, { ...EXAMPLES[0], kind: 'difference' },
  { ...EXAMPLES[1], kind: 'ones' }, { ...EXAMPLES[2], kind: 'difference' },
  { start: 301, remove: 6, kind: 'hundreds' },
]

export function createQuestions(random = Math.random) {
  const offset = Math.floor(random() * 9)
  const questions = Array.from({ length: 6 }, (_, index) => {
    const tens = (index + offset) % 9 + 1
    const ones = index === 0 ? 0 : Math.floor(random() * 9)
    const remove = ones + 1 + Math.floor(random() * (9 - ones))
    return { start: tens * 10 + ones, remove, kind: index % 2 === 0 ? 'ones' : 'difference' }
  })
  const hundred = 2 + Math.floor(random() * 6)
  return [...questions, { start: hundred * 100 + 2, remove: 8, kind: 'hundreds' },
    { start: (hundred + 1) * 100 + 1, remove: 7, kind: 'inverse' }]
}

export function answerOptions(question) {
  const answer = expectedAnswer(question)
  const range = question.start < 100 ? 100 : 1000
  return [0, 1, 3, 7].map((offset) => (answer + offset) % range).sort((a, b) => a - b)
}

export const isCorrect = (question, response) => response === expectedAnswer(question)

export function summarize(responses) {
  return {
    total: responses.length,
    first: responses.filter(({ question, first }) => isCorrect(question, first)).length,
    final: responses.filter(({ question, answer }) => isCorrect(question, answer)).length,
  }
}
