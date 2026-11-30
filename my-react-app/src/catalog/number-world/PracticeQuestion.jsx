import Basket from '../counting/Basket.jsx'
import Blocks from '../place-value/Blocks.jsx'
import NumberLine from '../number-lines/NumberLine.jsx'
import { Collection, OrderChoices } from '../comparison/ComparisonControls.jsx'
import { COUNTING_TEXT } from '../counting/countingText.js'
import { PLACE_TEXT } from '../place-value/placeValueText.js'
import { COMPARISON_TEXT } from '../comparison/comparisonText.js'
import { NUMBER_LINES_TEXT } from '../number-lines/numberLinesText.js'
import { SYMBOLS } from '../comparison/comparison.js'
import { expandedForm } from '../place-value/placeValue.js'
import { LINE_MAX, sequenceFrom } from '../number-lines/numberLines.js'
import { questionPrompt } from './practicePresentation.js'

function Choices({ options, answer, update, locked, copy, names }) {
  return (
    <fieldset className="practice-choices" disabled={locked}>
      <legend>{copy.answer}</legend>
      {options.map((option) => (
        <label key={option}>
          <input type="radio" name="practice-answer" checked={answer === option} aria-label={names?.[option]}
            onChange={() => update(option)} />
          <span>{option}</span>
        </label>
      ))}
    </fieldset>
  )
}

export default function PracticeQuestion({ question, language, copy, answer, update, blocks, setBlocks, locked }) {
  const { kind, value, collection, values, target, start, delta, blank } = question
  const prompt = questionPrompt(question, language, copy)
  const comparison = COMPARISON_TEXT[language]
  const lines = NUMBER_LINES_TEXT[language]
  const fieldProps = { answer, update, locked, copy }

  if (kind === 'order') return <OrderChoices question={question} selection={answer ?? []} update={update} locked={locked} copy={comparison} />
  if (kind === 'build') {
    return <><p>{prompt}</p><Blocks blocks={blocks} copy={PLACE_TEXT[language]} setBlocks={locked ? undefined : setBlocks} showTotal={false} /></>
  }
  if (kind === 'compare') {
    return (
      <>
        <p>{prompt}</p>
        <div className="practice-comparable">
          {values.map((number, index) => (
            <section key={index} aria-label={comparison.sides[index]}>
              {collection ? <Collection value={number} copy={comparison} /> : <strong>{number}</strong>}
            </section>
          ))}
        </div>
        <Choices {...fieldProps} options={SYMBOLS} names={comparison.names} />
      </>
    )
  }
  if (kind === 'count' || kind === 'expanded') {
    const options = kind === 'count'
      ? [0, 1, 3, 7].map((n) => (n + value) % 11).sort((a, b) => a - b)
      : [0, 1, 10, 12].map((n) => (n + value) % 1000).sort((a, b) => a % 13 - b % 13).map(expandedForm)
    return <><p>{prompt}</p>{kind === 'count' && <Basket count={value} copy={COUNTING_TEXT[language]} />}<Choices {...fieldProps} options={options} /></>
  }

  const terms = blank === undefined ? null : sequenceFrom(start, delta).map((value, index) => index === blank ? null : value)
  return (
    <>
      <p>{prompt}</p>
      {kind === 'find' && <NumberLine max={10} position={target} hidden copy={lines} />}
      {kind === 'move' && <NumberLine max={LINE_MAX} position={start} copy={lines} />}
      {terms && (
        <div className="number-series" role="img" aria-label={terms.map((term) => term ?? lines.blank).join(', ')}>
          {terms.map((term, index) => <span aria-hidden="true" key={index}>{term ?? '?'}</span>)}
        </div>
      )}
      <label className="practice-input">{copy.answer}
        <input inputMode="numeric" pattern="[0-9]{1,3}" maxLength={3} value={answer ?? ''} disabled={locked}
          onChange={(event) => update(event.target.value)} />
      </label>
    </>
  )
}
