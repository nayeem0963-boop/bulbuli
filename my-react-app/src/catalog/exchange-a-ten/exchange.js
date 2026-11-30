import { digitsFor, totalValue } from '../place-value/placeValue.js'

export const EXAMPLES = [
  { start: 32, remove: 7 }, { start: 40, remove: 6 }, { start: 53, remove: 8 },
]

export function tradeTen(blocks) {
  const [hundreds, tens, ones] = blocks
  return tens > 0 && ones < 10 ? [hundreds, tens - 1, ones + 10] : blocks
}

export function removeOnes(blocks, count) {
  const [hundreds, tens, ones] = blocks
  return Number.isInteger(count) && count > 0 && count <= ones ? [hundreds, tens, ones - count] : blocks
}

export function expectedAnswer({ start, remove, kind }) {
  const traded = tradeTen(digitsFor(start))
  return kind === 'ones' ? traded[2] : totalValue(removeOnes(traded, remove))
}

export const GUIDED = [
  { ...EXAMPLES[0], kind: 'ones' }, { ...EXAMPLES[0], kind: 'difference' },
  { ...EXAMPLES[1], kind: 'ones' }, { ...EXAMPLES[2], kind: 'difference' },
]

export function createQuestions(random = Math.random) {
  const offset = Math.floor(random() * 9)
  return Array.from({ length: 6 }, (_, index) => {
    const tens = (index + offset) % 9 + 1
    const ones = index === 0 ? 0 : Math.floor(random() * 9)
    const remove = ones + 1 + Math.floor(random() * (9 - ones))
    return { start: tens * 10 + ones, remove, kind: index % 2 === 0 ? 'ones' : 'difference' }
  })
}

export function answerOptions(question) {
  const answer = expectedAnswer(question)
  return [0, 1, 3, 7].map((offset) => (answer + offset) % 100).sort((a, b) => a - b)
}

export const isCorrect = (question, response) => response === expectedAnswer(question)

export function summarize(responses) {
  return {
    total: responses.length,
    first: responses.filter(({ question, first }) => isCorrect(question, first)).length,
    final: responses.filter(({ question, answer }) => isCorrect(question, answer)).length,
  }
}
