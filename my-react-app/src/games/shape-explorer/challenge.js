import { SHAPES, digits } from './shapes.js'

// The Challenge questions. Each has one right answer: a shape ('shape' questions, `matches` picks it out
// of the five shapes) or a number ('number' questions: how many sides or corners a shape has).
const shapeQuestion = (id, matches, prompt, explain) => ({ id, kind: 'shape', matches, prompt, explain })
const numberQuestion = (shapeId, ask) => ({ id: `${ask}-${shapeId}`, kind: 'number', shapeId, ask })

const SHAPE_QUESTIONS = [
  shapeQuestion('vertices-3', (s) => s.vertices === 3,
    { en: 'Which shape has 3 vertices?', bn: 'কোন আকারে ৩টি শীর্ষবিন্দু?' },
    { en: 'The triangle has 3 vertices.', bn: 'ত্রিভুজের ৩টি শীর্ষবিন্দু আছে।' }),
  shapeQuestion('five-sides', (s) => s.sides === 5,
    { en: 'Which shape has 5 sides?', bn: 'কোন আকারে ৫টি বাহু?' },
    { en: 'The pentagon has 5 sides.', bn: 'পঞ্চভুজের ৫টি বাহু আছে।' }),
  shapeQuestion('no-corners', (s) => s.vertices === 0,
    { en: 'Which shape has no corners?', bn: 'কোন আকারের কোনো কোণা নেই?' },
    { en: 'The circle has no corners. Its edge is curved.', bn: 'বৃত্তের কোনো কোণা নেই। এর কিনারা বাঁকা।' }),
  shapeQuestion('equal-sides', (s) => s.id === 'square',
    { en: 'Which shape has 4 sides that are all the same length?', bn: 'কোন আকারের ৪টি বাহুই সমান?' },
    { en: 'The square has 4 equal sides.', bn: 'বর্গক্ষেত্রের ৪টি বাহুই সমান।' }),
  shapeQuestion('long-short', (s) => s.id === 'rectangle',
    { en: 'Which shape has 4 sides: two long and two short?', bn: 'কোন আকারের ৪টি বাহু: দুটি লম্বা আর দুটি ছোট?' },
    { en: 'The rectangle has two long sides and two short sides.', bn: 'আয়তক্ষেত্রের দুটি বাহু লম্বা আর দুটি ছোট।' }),
]

const NUMBER_QUESTIONS = [
  numberQuestion('triangle', 'sides'),
  numberQuestion('rectangle', 'vertices'),
  numberQuestion('pentagon', 'sides'),
  numberQuestion('circle', 'vertices'),
  numberQuestion('square', 'sides'),
]

export const BANK = [...SHAPE_QUESTIONS, ...NUMBER_QUESTIONS]
export const NUMBER_CHOICES = [0, 3, 4, 5]
export const CHALLENGE_LENGTH = 6

const shapeById = (id) => SHAPES.find((shape) => shape.id === id)

/** A ready-to-play question: prompt and explanation in both languages, the choices, and the one right answer. */
export function buildQuestion(item) {
  if (item.kind === 'shape') {
    const answers = SHAPES.filter(item.matches)
    return { id: item.id, kind: 'shape', prompt: item.prompt, explain: item.explain, choices: SHAPES.map((shape) => shape.id), answer: answers[0].id }
  }
  const shape = shapeById(item.shapeId)
  const number = shape[item.ask]
  const corners = item.ask === 'vertices'
  const name = (language) => shape[language]
  return {
    id: item.id,
    kind: 'number',
    subject: shape.id,
    prompt: {
      en: `How many ${corners ? 'corners' : 'sides'} does the ${name('en').toLowerCase()} have?`,
      bn: `${name('bn')}-এর ${corners ? 'কোণা' : 'বাহু'} কয়টি?`,
    },
    explain: {
      en: number === 0 ? `The ${name('en').toLowerCase()} has no corners.` : `The ${name('en').toLowerCase()} has ${number} ${corners ? 'corners' : 'sides'}.`,
      bn: number === 0 ? `${name('bn')}-এর কোনো কোণা নেই।` : `${name('bn')}-এর ${digits(number, 'bn')}টি ${corners ? 'কোণা' : 'বাহু'} আছে।`,
    },
    choices: NUMBER_CHOICES,
    answer: number,
  }
}

/** A new set of questions in a random order, mixing "which shape" and "how many" questions. */
export function newQuestions(random = Math.random, length = CHALLENGE_LENGTH) {
  const items = [...BANK]
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items.slice(0, length).map(buildQuestion)
}
