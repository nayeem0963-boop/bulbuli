import { divide } from '../division/division.js'

export const EXAMPLES = [
  { kind: 'full', total: 14, divisor: 4 },
  { kind: 'all', total: 14, divisor: 4 },
]
export const GUIDED = [
  { kind: 'full', total: 17, divisor: 5 },
  { kind: 'all', total: 17, divisor: 5 },
  { kind: 'all', total: 12, divisor: 4 },
]

export function storyAnswer(problem) {
  const { quotient, remainder } = divide(problem)
  return quotient + Number(problem.kind === 'all' && remainder > 0)
}

export function generateRemainders(random = Math.random) {
  return [
    ['all', 3, true], ['full', 4, true], ['all', 5, false], ['full', 6, false],
  ].map(([kind, divisor, hasLeftovers]) => {
    const quotient = 2 + Math.floor(random() * 3)
    const remainder = hasLeftovers ? 1 + Math.floor(random() * (divisor - 1)) : 0
    return { kind, divisor, total: quotient * divisor + remainder }
  })
}
