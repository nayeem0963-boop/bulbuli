export function splitDivision({ total, divisor }) {
  const large = 10 * Math.floor(total / (10 * divisor))
  const leftover = total - large * divisor
  const small = Math.floor(leftover / divisor)
  return { large, small, quotient: large + small, remainder: leftover % divisor }
}

export function divisionChoices(problem) {
  const { quotient, remainder } = splitDivision(problem)
  return [`${quotient + 1}:${remainder}`, `${quotient}:${remainder}`, `${quotient}:${(remainder + 1) % problem.divisor}`]
    .sort((a,b) => a.localeCompare(b, 'en', { numeric: true }))
}

export function divisionPractice(random = Math.random) {
  const offset = Math.floor(random() * 4)
  return [3,4,5,6].map((divisor,index) => ({
    divisor, check: index === 3,
    total: divisor * (22 + offset + index * 8) + (index % 2 ? 2 : 0),
  }))
}
