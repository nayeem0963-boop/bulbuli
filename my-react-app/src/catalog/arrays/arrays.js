export const EXAMPLE = { rows: 3, perRow: 4 }
export const GUIDED = [{ rows: 2, perRow: 3 }, { rows: 4, perRow: 2 }]
export const arrayTotal = ({ rows, perRow }) => rows * perRow
export const repeatedAddition = ({ rows, perRow }) => Array(rows).fill(perRow).join(' + ')
export const correctArray = (problem, answer) =>
  problem.rows === answer.rows && problem.perRow === answer.perRow && arrayTotal(problem) === answer.total

export function generateArrays(random = Math.random) {
  return [2, 3, 4, 5].map((rows) => ({ rows, perRow: 2 + Math.floor(random() * 4) }))
}
