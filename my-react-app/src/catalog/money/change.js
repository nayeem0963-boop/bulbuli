export const changeDue = ({ price, paid }) => paid - price

export function countUp({ price, paid }) {
  const nextTen = Math.ceil(price / 10) * 10
  return nextTen > price && nextTen < paid ? [nextTen - price, paid - nextTen] : [paid - price]
}

export const DENOMINATIONS = [20, 10, 5, 2, 1]

export function changePieces(change) {
  return DENOMINATIONS.flatMap((value) => {
    const count = Math.floor(change / value)
    change -= count * value
    return Array(count).fill(value)
  })
}

export function changeChoices(problem) {
  const correct = changeDue(problem)
  return [...new Set([correct, problem.price, correct + 1, Math.max(0, correct - 1)])].slice(0, 3).sort((a, b) => a - b)
}

export const GUIDED_CHANGE = [{ price: 27, paid: 50 }, { price: 20, paid: 20 }]

export function changePractice(random = Math.random) {
  return [
    { price: 11 + Math.floor(random() * 7), paid: 20 },
    { price: 20 + Math.floor(random() * 8), paid: 50 },
    { price: 41 + Math.floor(random() * 8), paid: 50 },
    { price: 10, paid: 10 },
  ]
}
