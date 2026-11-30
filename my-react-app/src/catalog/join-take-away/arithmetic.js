export const MAX_QUANTITY = 20
export const OPERATIONS = ['join', 'take']
export const quantityLimit = (start, operation) => operation === 'take' ? start : MAX_QUANTITY - start
export const result = ({ operation, start, change }) => operation === 'take' ? start - change : start + change
export const equation = (scenario, total = result(scenario)) =>
  `${scenario.start} ${scenario.operation === 'take' ? '−' : '+'} ${scenario.change} = ${total}`

export function setWorkspace(scenario, update) {
  const next = { ...scenario, ...update }
  return { ...next, change: Math.min(next.change, quantityLimit(next.start, next.operation)) }
}

const item = (operation, start, change, kind) => ({ operation, start, change, kind })

export const EXAMPLES = [
  item('join', 3, 2), item('take', 5, 2), item('join', 4, 0), item('take', 4, 0), item('take', 4, 4),
]

export const GUIDED = [
  item('join', 2, 3, 'visual'), item('take', 6, 2, 'visual'),
  item('join', 4, 1, 'match'), item('take', 5, 5, 'symbolic'),
  item('join', 7, 0, 'story'), item('take', 8, 3, 'story'),
]

export function createArithmeticQuestions(random = Math.random) {
  const pick = (low, high) => low + Math.floor(random() * (high - low + 1))
  const small = pick(2, 6)
  const larger = pick(9, 15)
  const boundary = pick(10, 20)
  const pairs = [
    [item('join', small, pick(1, 5), 'visual'), item('take', pick(5, 9), pick(1, 4), 'visual')],
    [item('join', larger, 0, 'symbolic'), item('take', boundary, boundary, 'symbolic')],
    [item('join', larger, pick(1, MAX_QUANTITY - larger), 'story'), item('take', larger, pick(1, larger - 1), 'story')],
    [item('join', pick(2, 6), pick(1, 4), 'match'), item('take', pick(6, 10), pick(1, 5), 'match')],
  ]
  // Pick one direction for the full alternation so pair boundaries stay mixed.
  return random() < .5 ? pairs.flat() : pairs.flatMap(([join, take]) => [take, join])
}

export function correctAnswer(question) {
  return question.kind === 'match' ? equation(question) : result(question)
}

export function optionsFor(question) {
  const total = result(question)
  const alternatives = [0, 1, 3, 6].map((offset) => (total + offset) % (MAX_QUANTITY + 1)).sort((a, b) => a - b)
  if (question.kind !== 'match') return alternatives
  const other = question.operation === 'join' ? 'take' : 'join'
  const change = question.change === 0 ? 1 : question.change
  const start = other === 'take' ? Math.max(question.start, change) : Math.min(question.start, MAX_QUANTITY - change)
  const differentAmount = (question.change + 1) % (quantityLimit(question.start, question.operation) + 1)
  const distractors = new Set([
    equation(question),
    equation({ operation: other, start, change }),
    equation({ ...question, change: differentAmount }),
    equation(question, (total + 1) % (MAX_QUANTITY + 1)),
  ])
  for (const alternative of alternatives) {
    if (distractors.size === 4) break
    distractors.add(equation(question, alternative))
  }
  return [...distractors].sort()
}

export const isArithmeticAnswer = (question, response) => response === correctAnswer(question)

export function summarizeArithmetic(results) {
  return {
    total: results.length,
    firstCorrect: results.filter(({ first, question }) => isArithmeticAnswer(question, first)).length,
    finalCorrect: results.filter(({ response, question }) => isArithmeticAnswer(question, response)).length,
    byOperation: OPERATIONS.map((operation) => {
      const group = results.filter(({ question }) => question.operation === operation)
      return { operation, total: group.length, firstCorrect: group.filter(({ first, question }) => isArithmeticAnswer(question, first)).length }
    }),
  }
}
