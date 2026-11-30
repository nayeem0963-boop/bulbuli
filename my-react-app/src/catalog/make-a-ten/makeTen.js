import { changeBlock, digitsFor, exchangeBlocks, totalValue } from '../place-value/placeValue.js'

export const EXAMPLES = [{ start: 27, add: 5 }, { start: 38, add: 4 }, { start: 46, add: 7 }]

export function makeTenModel({ start, add }) {
  const initial = digitsFor(start)
  const joined = changeBlock(initial, 2, add)
  const grouped = exchangeBlocks(joined, 2)
  return { initial, joined, grouped }
}

export const GUIDED = [
  { ...EXAMPLES[0], kind: 'ones' }, { ...EXAMPLES[0], kind: 'total' },
  { ...EXAMPLES[1], kind: 'ones' }, { ...EXAMPLES[2], kind: 'total' },
]

export function generateMakeTen(random = Math.random) {
  const tensOffset = Math.floor(random() * 8)
  return Array.from({ length: 6 }, (_, index) => {
    const tens = (tensOffset + index) % 8 + 1
    const ones = 1 + Math.floor(random() * 9)
    const add = 10 - ones + Math.floor(random() * ones)
    return { start: 10 * tens + ones, add, kind: index % 2 === 0 ? 'ones' : 'total' }
  })
}

export function makeTenAnswer(question) {
  const { grouped } = makeTenModel(question)
  return question.kind === 'ones' ? grouped[2] : totalValue(grouped)
}

export function makeTenOptions(question) {
  const answer = makeTenAnswer(question)
  return [0, 1, 3, 7].map((offset) => (answer + offset) % (question.kind === 'ones' ? 10 : 100)).sort((a, b) => a - b)
}
