import { COUNTING_TEXT } from '../counting/countingText.js'
import { PLACE_TEXT } from '../place-value/placeValueText.js'
import { COMPARISON_TEXT } from '../comparison/comparisonText.js'
import { NUMBER_LINES_TEXT } from '../number-lines/numberLinesText.js'
import { firstDifference } from '../comparison/comparison.js'
import { digitsFor, expandedForm, PLACES } from '../place-value/placeValue.js'
import { sequenceFrom } from '../number-lines/numberLines.js'
import { practiceAnswer } from './practice.js'

export function questionPrompt(question, language, copy) {
  const { kind, value, place, descending, start, size, jumps, delta } = question
  const comparison = COMPARISON_TEXT[language]
  const lines = NUMBER_LINES_TEXT[language]
  const names = PLACE_TEXT[language].names
  if (kind === 'count') return COUNTING_TEXT[language].howMany
  if (kind === 'build') return PLACE_TEXT[language].build(value)
  if (kind === 'digit-value') return copy.digit(digitsFor(value)[place], value, names[place])
  if (kind === 'expanded') return PLACE_TEXT[language].expression(value)
  if (kind === 'compare') return comparison.choose
  if (kind === 'order') return descending ? comparison.desc : comparison.asc
  if (kind === 'move') return lines.move(start, jumps, size, lines.directions[delta < 0 ? 0 : 1])
  return lines[kind]
}

export function practiceExplanation(question, language, copy, hint = false) {
  const { kind, value, place, descending, values, start, size, jumps, delta, target } = question
  const comparison = COMPARISON_TEXT[language]
  const lines = NUMBER_LINES_TEXT[language]
  const placeCopy = PLACE_TEXT[language]
  const expected = practiceAnswer(question)
  if (kind === 'count') return hint ? copy.countHint : copy.countExplanation(value)
  if (kind === 'digit-value') return hint ? copy.digitHint : copy.digitExplanation(digitsFor(value)[place], PLACES[place], expected)
  if (kind === 'build' || kind === 'expanded') return hint ? placeCopy.retry[kind] : placeCopy.explainValue(value, expandedForm(value))
  if (kind === 'order') return hint ? comparison.retryOrder : descending ? comparison.descReason : comparison.ascReason
  if (kind === 'compare') {
    if (hint) return question.collection ? comparison.retryCount : comparison.retryCompare
    const diff = firstDifference(...values)
    if (!diff) return comparison.equal
    return question.collection ? comparison.smallReason(...values) : comparison.reason(comparison.places[diff.place], diff.leftDigit, diff.rightDigit)
  }
  if (kind === 'find') return hint ? lines.retryFind : lines.explainFind(target)
  if (kind === 'move') return hint ? lines.retryMove : lines.explainMove(start, jumps, size, lines.directions[delta < 0 ? 0 : 1], expected)
  return hint ? lines.retryPattern : lines.explainPattern(delta, sequenceFrom(start, delta))
}

export function formatResponse(value) {
  return Array.isArray(value) ? value.join(' → ') : String(value)
}

export function reviewContext(question) {
  if (question.values) return question.values.join(', ')
  if (question.blank === undefined) return ''
  return sequenceFrom(question.start, question.delta).map((value, index) => index === question.blank ? '?' : value).join(', ')
}
