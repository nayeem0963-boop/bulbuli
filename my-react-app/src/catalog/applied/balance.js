export const solution = ({ added, total, factor = 1 }) => (total - added) / factor
export const BALANCE_EXAMPLE = { added: 3, total: 8 }
export const BALANCE_GUIDED = [{ added: 4, total: 10 }, { factor: 3, added: 7, total: 13 }]

export function moveBalance(problem, amount, both) {
  return { ...problem, added: problem.added + amount, total: both ? problem.total + amount : problem.total }
}

export function balancePractice(random = Math.random) {
  const offset = Math.floor(random() * 4)
  return [3, 5, 8, 9].map((answer, i) => {
    const added = i + 2 + offset
    const factor = i < 2 ? 1 : i
    return { factor, added, total: factor * answer + added }
  })
}

export function undoEquation({ factor, added, total }, operation) {
  if (operation === 'subtract' && added > 0) return { factor, added: 0, total: total - added }
  if (operation === 'divide' && added === 0 && factor > 1) return { factor: 1, added, total: total / factor }
  return null
}
