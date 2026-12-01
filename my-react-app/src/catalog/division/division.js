export const GUIDED = [
  { kind: 'share', total: 12, divisor: 3 },
  { kind: 'group', total: 14, divisor: 4 },
]

export function divide({ total, divisor }) {
  return { quotient: Math.floor(total / divisor), remainder: total % divisor }
}

export function correctDivision(problem, answer) {
  const { quotient, remainder } = divide(problem)
  return answer.quotient === quotient && answer.remainder === remainder
}

export function generateDivision(random = Math.random) {
  return [2, 3, 4, 5].map((divisor, index) => {
    const kind = index % 2 === 0 ? 'group' : 'share'
    const quotient = 2 + Math.floor(random() * 3)
    const remainder = index < 2 ? 0 : 1 + Math.floor(random() * (divisor - 1))
    return { kind, divisor, total: divisor * quotient + remainder }
  })
}

export function divisionRound(problem, rounds) {
  const { kind, total, divisor } = problem
  const { quotient } = divide(problem)
  return {
    counts: kind === 'share'
      ? Array(divisor).fill(rounds)
      : Array.from({ length: quotient }, (_, index) => index < rounds ? divisor : 0),
    left: total - rounds * divisor,
    done: rounds === quotient,
  }
}
