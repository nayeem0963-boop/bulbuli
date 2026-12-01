import { changeBlock, digitsFor, exchangeBlocks, totalValue } from '../place-value/placeValue.js'

export const EXAMPLES = [{ start: 27, add: 5 }, { start: 38, add: 4 }, { start: 46, add: 7 }, { start: 198, add: 6 }]

export function makeTenModel({ start, add }) {
  const initial = digitsFor(start)
  const joined = changeBlock(initial, 2, add)
  const grouped = exchangeBlocks(exchangeBlocks(joined, 2), 1)
  return { initial, joined, grouped }
}

export const GUIDED = [
  { ...EXAMPLES[0], kind: 'ones' }, { ...EXAMPLES[0], kind: 'total' },
  { ...EXAMPLES[1], kind: 'ones' }, { ...EXAMPLES[2], kind: 'total' },
  { start: 197, add: 5, kind: 'hundreds' },
]

export function generateMakeTen(random = Math.random) {
  const tensOffset = Math.floor(random() * 8)
  const questions = Array.from({ length: 6 }, (_, index) => {
    const tens = (tensOffset + index) % 8 + 1
    const ones = 1 + Math.floor(random() * 9)
    const add = 10 - ones + Math.floor(random() * ones)
    return { start: 10 * tens + ones, add, kind: index % 2 === 0 ? 'ones' : 'total' }
  })
  const hundred = 1 + Math.floor(random() * 6)
  return [...questions, { start: hundred * 100 + 96, add: 8, kind: 'hundreds' },
    { start: (hundred + 1) * 100 + 98, add: 7, kind: 'inverse' }]
}

export function makeTenAnswer(question) {
  if (question.kind === 'inverse') return question.start
  const { grouped } = makeTenModel(question)
  return question.kind === 'ones' ? grouped[2] : totalValue(grouped)
}

export function makeTenOptions(question) {
  const answer = makeTenAnswer(question)
  const range = question.kind === 'ones' ? 10 : question.start < 100 ? 100 : 1000
  return [0, 1, 3, 7].map((offset) => (answer + offset) % range).sort((a, b) => a - b)
}
