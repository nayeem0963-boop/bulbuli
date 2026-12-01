export const saving = ({ price, percent }) => price * percent / 100
export const salePrice = (problem) => problem.price - saving(problem)
export const PERCENT_GUIDED = [{ price: 200, percent: 25 }, { price: 100, percent: 10 }]
export function percentPractice(random = Math.random) {
  const scale = 1 + Math.floor(random() * 3)
  return [10, 20, 25, 50].map((percent, i) => ({ price: 100 * (scale + i), percent }))
}
