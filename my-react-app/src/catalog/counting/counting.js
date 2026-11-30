export const COUNTING_LESSON = { unitId: 'number.count-compare', slug: 'counting' }
export const MAX_COUNT = 10
export const GUIDED_COUNTS = [2, 4, 5]

function samplePair(low, high, random) {
  const counts = Array.from({ length: high - low + 1 }, (_, index) => low + index)
  const first = counts.splice(Math.floor(random() * counts.length), 1)[0]
  return [first, counts[Math.floor(random() * counts.length)]]
}

// Begin within 1–5, then assess the expanded range with zero and two higher counts.
export function createIndependentQuestions(random = Math.random) {
  const early = samplePair(1, 5, random)
  const expanded = [0, ...samplePair(6, MAX_COUNT, random)]
  for (let index = expanded.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    const candidate = expanded[swap]
    expanded[swap] = expanded[index]
    expanded[index] = candidate
  }
  return [...early, ...expanded]
}

export function isCountingAnswer(count, answer) {
  return Number.isInteger(count) && count >= 0 && count <= MAX_COUNT && answer === count
}

export function summarizeCounting(answers) {
  return { correct: answers.filter(({ count, answer }) => isCountingAnswer(count, answer)).length, total: answers.length }
}
