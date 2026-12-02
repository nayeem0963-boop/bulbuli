import { formatDigits } from '../../utils/mathHeroText.js'
import { TEXT } from './text.js'

export const LETTERS = ['A', 'B', 'C', 'D', 'E']

/** What Mochi reads aloud for a puzzle (pictures cannot be read, so those only get the question). */
export function spokenQuestion(question, language) {
  const text = TEXT[language] ?? TEXT.en
  const base = question.prompt[language]
  const choices = (items) => `${text.choicesAre}: ${items.map((item, i) => `${LETTERS[i]}: ${item}`).join('. ')}.`
  if (question.kind === 'numbers') {
    return formatDigits(`${base} ${question.sequence.join(', ')}, ${text.sequenceGap}. ${choices(question.options)}`, language)
  }
  if (question.kind === 'odd') return formatDigits(`${base} ${choices(question.options)}`, language)
  if (question.kind === 'verbal') return `${base} ${choices(question.options.map((option) => option[language]))}`
  return base
}
