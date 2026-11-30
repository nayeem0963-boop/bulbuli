export const PLACES = [100, 10, 1]
export const EMPTY_BLOCKS = [0, 0, 0]
export const MAX_VALUE = 999

export const totalValue = (blocks) => blocks.reduce((total, count, index) => total + count * PLACES[index], 0)
export const digitsFor = (value) => PLACES.map((place) => Math.floor(value / place) % 10)
export const expandedForm = (value) => digitsFor(value).map((digit, index) => digit * PLACES[index]).filter(Boolean).join(' + ') || '0'

export function changeBlock(blocks, index, delta) {
  const next = blocks.map((count, slot) => slot === index ? count + delta : count)
  return next[index] >= 0 && totalValue(next) <= MAX_VALUE ? next : blocks
}

export function exchangeBlocks(blocks, index) {
  if (index < 1 || blocks[index] < 10) return blocks
  return blocks.map((count, slot) => {
    if (slot === index) return count - 10
    return slot === index - 1 ? count + 1 : count
  })
}

export const GUIDED_QUESTIONS = [
  { kind: 'position', value: 314, place: 1 },
  { kind: 'blocks', value: 203 },
  { kind: 'build', value: 111 },
  { kind: 'expanded', value: 406 },
]

export function createPlaceQuestions(random = Math.random) {
  const start = 100 + Math.floor(random() * 860)
  const place = Math.floor(random() * 3)
  return [
    { kind: 'position', value: start, place },
    { kind: 'blocks', value: start + 1 },
    { kind: 'build', value: 100 + Math.floor(random() * 3) * 100 + Math.floor(random() * 4) * 10 + Math.floor(random() * 5) },
    { kind: 'expanded', value: start + 3 },
  ]
}

export function expectedAnswer(question) {
  if (question.kind === 'position') return digitsFor(question.value)[question.place]
  if (question.kind === 'expanded') return expandedForm(question.value)
  return question.value
}

export const isPlaceAnswer = (question, response) => expectedAnswer(question) === response
