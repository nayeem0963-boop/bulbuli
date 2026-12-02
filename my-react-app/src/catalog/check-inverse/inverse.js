export const GUIDED = [
  { start: 27, change: 5, operation: '+' },
  { start: 42, change: 6, operation: '−' },
]
export const result = ({ start, change, operation }) => operation === '+' ? start + change : start - change
export const inverse = (operation) => operation === '+' ? '−' : '+'

export function correctAnswer(problem, answer) {
  return answer.operation === problem.operation &&
    answer.total === result(problem) && answer.check === inverse(problem.operation)
}

export function generateInverseQuestions(random = Math.random) {
  const begins = [12, 27, 42, 57]
  return begins.map((minimum, index) => ({
    start: minimum + Math.floor(random() * 10),
    change: 2 + Math.floor(random() * 7),
    operation: index % 2 === 0 ? '−' : '+',
  }))
}
