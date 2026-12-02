export const FRUITS = ['apple', 'banana', 'mango']
export const CHART_MAX = 10
export const CHART_EXAMPLE = { counts: [4, 6, 8], target: 2, kind: 'difference' }

export function chartAnswer({ counts, target, kind }) {
  if (kind === 'total') return counts.reduce((sum, value) => sum + value, 0)
  if (kind === 'difference') return counts[target] - counts[0]
  return counts[target]
}

export const CHART_GUIDED = [
  { counts: [3, 6, 9], target: 1, kind: 'read' },
  { counts: [2, 4, 7], target: 2, kind: 'difference' },
]

export function chartPractice(random = Math.random) {
  const n = 1 + Math.floor(random() * 3)
  return [
    { counts: [n, n + 3, n + 5], target: 2, kind: 'read' },
    { counts: [n + 1, n + 4, n], target: 1, kind: 'difference' },
    { counts: [n, n + 2, n + 4], target: 0, kind: 'total' },
    { counts: [n + 2, n + 5, n + 1], target: 0, kind: 'read' },
  ]
}
