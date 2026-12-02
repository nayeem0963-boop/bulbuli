export function compareFractions(a, b) {
  return Math.sign(a.numerator * b.denominator - b.numerator * a.denominator)
}

export function splitFraction(fraction, factor) {
  return { numerator: fraction.numerator * factor, denominator: fraction.denominator * factor }
}

export const INITIAL = { numerator: 1, denominator: 2 }

export const GUIDED = [
  { left: INITIAL, right: { numerator: 2, denominator: 4 } },
  { left: { numerator: 1, denominator: 4 }, right: { numerator: 2, denominator: 4 } },
]

export function generateFractions(random = Math.random) {
  return [2, 3, 4, 5].map((denominator, index) => {
    const numerator = 1 + Math.floor(random() * (denominator - 1))
    const left = { numerator, denominator }
    const right = splitFraction(left, 2)
    if (index === 1) right.numerator++
    if (index === 2) right.numerator--
    return { left, right }
  })
}
