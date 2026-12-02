export const unitPrice = ({ count, price }) => price / count

export function compareRates({ first, second }) {
  return Math.sign(first.price * second.count - second.price * first.count)
}

export const offer = (count, rate) => ({ count, price: count * rate })
export const rateTable = (pack) => [offer(1, unitPrice(pack)), pack, offer(pack.count * 2, unitPrice(pack))]

export const RATE_EXAMPLE = { first: offer(3, 6), second: offer(5, 5) }
export const GUIDED_RATES = [
  { first: offer(2, 7), second: offer(4, 6) },
  { first: offer(3, 4), second: offer(5, 4) },
]

export function generateRates(random = Math.random) {
  const rate = 3 + Math.floor(random() * 5)
  return [
    { first: offer(4, rate), second: offer(2, rate + 1) },
    { first: offer(2, rate + 2), second: offer(5, rate) },
    { first: offer(4, rate + 1), second: offer(6, rate + 1) },
    { first: offer(3, rate), second: offer(6, rate + 1) },
  ]
}
