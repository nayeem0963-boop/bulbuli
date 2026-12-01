import { compareFractions } from './fractions.js'

export const shadedLength = ({ whole, numerator, denominator }) => whole * numerator / denominator

export function compareAmounts({ left, right }) {
  return compareFractions(
    { ...left, numerator: left.whole * left.numerator },
    { ...right, numerator: right.whole * right.numerator },
  )
}

const half = (whole) => ({ whole, numerator: 1, denominator: 2 })
const third = (whole) => ({ whole, numerator: 1, denominator: 3 })

export const AMOUNT_EXAMPLES = [
  { left: half(4), right: half(8) },
  { left: half(4), right: third(6) },
]

export const GUIDED_AMOUNTS = [
  { left: half(8), right: half(4) },
  { left: third(6), right: half(4) },
]

export function generateAmounts(random = Math.random) {
  const small = 2 + 2 * Math.floor(random() * 2)
  const medium = small + 2
  return [
    { left: half(small), right: half(medium) },
    { left: third(3), right: half(2) },
    { left: half(8), right: third(random() < 0.5 ? 6 : 9) },
    { left: half(6), right: third(9) },
  ]
}
