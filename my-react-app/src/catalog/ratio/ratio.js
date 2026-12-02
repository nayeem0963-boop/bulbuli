export const BASE_RATIO = [2, 3]

export function equivalentRatio([first, second], [otherFirst, otherSecond]) {
  return first * otherSecond === second * otherFirst
}

export function batchRatio(pair, batches) {
  return pair.map((count) => count * batches)
}

export const RATIO_EXAMPLES = [
  { base: BASE_RATIO, candidate: [4, 6] },
  { base: BASE_RATIO, candidate: [3, 4] },
]

export const GUIDED_RATIOS = [
  { base: BASE_RATIO, candidate: [6, 9] },
  { base: BASE_RATIO, candidate: [5, 6] },
]

export function generateRatios(random = Math.random) {
  const multiplier = random() < 0.5 ? 2 : 3
  return [
    { base: [1, 2], candidate: batchRatio([1, 2], multiplier) },
    { base: [2, 3], candidate: [4, 5] },
    { base: [3, 2], candidate: batchRatio([3, 2], multiplier) },
    { base: [1, 3], candidate: [3, 1] },
  ]
}
