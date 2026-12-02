export const STEP_SIZES = [1, 2, 5, 10]
export const LINE_MAX = 20

export const tickPosition = (value, max, start = 0, end = 1) => start + (end - start) * (value / max)

export function moveNumber(position, delta, max = LINE_MAX) {
  const next = position + delta
  return next < 0 || next > max ? position : next
}

export function sequenceFrom(start, delta, count = 4) {
  return Array.from({ length: count }, (_, index) => start + index * delta)
}

export function previewSequence(start, delta, max = LINE_MAX, count = 4) {
  return sequenceFrom(start, delta, count).filter((value) => value >= 0 && value <= max)
}

const find = (target) => ({ kind: 'find', target })
const move = (start, size, delta, jumps) => ({ kind: 'move', start, size, delta: size * delta, jumps })
const pattern = (kind, start, delta, blank = 3) => ({ kind, start, delta, blank })

export const GUIDED = [
  find(4),
  move(1, 2, 1, 3),
  pattern('missing', 0, 2, 2),
  pattern('increase', 2, 1),
  pattern('decrease', 15, -5),
  pattern('skip', 0, 10),
]

export function createNumberLineQuestions(random = Math.random) {
  const pick = (low, high) => low + Math.floor(random() * (high - low + 1))
  const size = STEP_SIZES[pick(0, STEP_SIZES.length - 1)]
  const jumps = pick(1, Math.min(3, Math.floor(LINE_MAX / size)))
  const start = pick(size * jumps, LINE_MAX)
  const decreaseBy = pick(1, 5)
  const skipBy = STEP_SIZES[pick(1, STEP_SIZES.length - 1)]
  return [
    find(pick(0, 10)),
    move(start, size, -1, jumps),
    pattern('missing', pick(0, 5), pick(1, 3), pick(1, 2)),
    pattern('increase', pick(0, 6), pick(1, 3)),
    pattern('decrease', decreaseBy * 3 + pick(0, 4), -decreaseBy),
    pattern('skip', pick(0, 4), skipBy),
  ]
}

export function expectedNumber(question) {
  if (question.kind === 'find') return question.target
  if (question.kind === 'move') return question.start + question.delta * question.jumps
  return sequenceFrom(question.start, question.delta)[question.blank]
}

export function isNumberLineAnswer(question, response) {
  return typeof response === 'string' && /^[0-9]{1,2}$/.test(response)
    && Number(response) === expectedNumber(question)
}
