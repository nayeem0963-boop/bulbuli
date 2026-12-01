export const solution = ({ added, total }) => total - added
export const BALANCE_EXAMPLE = { added: 3, total: 8 }
export const BALANCE_GUIDED = [{ added: 4, total: 10 }, { added: 7, total: 9 }]

export function moveBalance(problem, amount, both) {
  return { added: problem.added + amount, total: both ? problem.total + amount : problem.total }
}

export function balancePractice(random = Math.random) {
  const offset = Math.floor(random() * 4)
  return [3, 5, 8, 9].map((answer, i) => ({ added: i + 2 + offset, total: answer + i + 2 + offset }))
}
