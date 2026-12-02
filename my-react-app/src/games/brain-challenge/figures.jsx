import { useId } from 'react'
import { formatDigits } from '../../utils/mathHeroText.js'
import { TEXT } from './text.js'

/** One square of the picture grid: one to three shapes. */
// Colour is never the only clue: orange is plain, green has stripes and blue has dots (for colour-blind players).
export function ShapeGlyph({ shape, color, count }) {
  const id = `bc-pattern-${useId().replace(/:/g, '')}`
  const texture = color === '#2a9d8f' ? 'stripes' : color === '#3a7bd5' ? 'dots' : null
  const spots = count === 1 ? [[30, 30, 15]] : count === 2 ? [[19, 30, 10], [41, 30, 10]] : [[30, 17, 9], [17, 42, 9], [43, 42, 9]]
  const draw = (fill, stroke) => spots.map(([x, y, r]) => {
    const common = { fill, stroke, strokeWidth: stroke ? 2 : 0, strokeLinejoin: 'round' }
    if (shape === 'circle') return <circle key={`${x}-${y}`} cx={x} cy={y} r={r} {...common} />
    if (shape === 'square') return <rect key={`${x}-${y}`} x={x - r} y={y - r} width={r * 2} height={r * 2} rx="2" {...common} />
    return <polygon key={`${x}-${y}`} points={`${x},${y - r} ${x + r},${y + r} ${x - r},${y + r}`} {...common} />
  })
  return (
    <svg className="bc-glyph" viewBox="0 0 60 60" aria-hidden="true" focusable="false">
      {texture && (
        <defs>
          {texture === 'stripes'
            ? <pattern id={id} patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><rect width="2.4" height="6" fill="#fff" opacity="0.7" /></pattern>
            : <pattern id={id} patternUnits="userSpaceOnUse" width="7" height="7"><circle cx="3.5" cy="3.5" r="1.5" fill="#fff" opacity="0.85" /></pattern>}
        </defs>
      )}
      {draw(color, '#1b2a49')}
      {texture && draw(`url(#${id})`, null)}
    </svg>
  )
}

/** A shape made of squares (for the turning puzzles). */
export function PolyShape({ cells }) {
  const unit = 12
  const rows = Math.max(...cells.map(([r]) => r)) + 1
  const cols = Math.max(...cells.map(([, c]) => c)) + 1
  const offsetX = ((4 - cols) * unit) / 2
  const offsetY = ((4 - rows) * unit) / 2
  return (
    <svg className="bc-poly" viewBox={`0 0 ${4 * unit} ${4 * unit}`} aria-hidden="true" focusable="false">
      {cells.map(([r, c]) => <rect key={`${r}-${c}`} x={offsetX + c * unit + 0.7} y={offsetY + r * unit + 0.7} width={unit - 1.4} height={unit - 1.4} rx="1.6" fill="#7b6cff" stroke="#2c2470" strokeWidth="1" />)}
    </svg>
  )
}

const cellWords = (cell, language) => {
  const text = TEXT[language] ?? TEXT.en
  return text.cellLabel(cell.count, text.colors[cell.color], text.shapes[cell.shape])
}

/** What a choice looks like (and what a screen reader hears). */
export function OptionContent({ question, option, language }) {
  const text = TEXT[language] ?? TEXT.en
  if (question.kind === 'matrix') return <><ShapeGlyph {...option} /><span className="bc-sr">{cellWords(option, language)}</span></>
  if (question.kind === 'spatial') return <><PolyShape cells={option} /><span className="bc-sr">{text.shapeLabel(option.length)}</span></>
  if (question.kind === 'verbal') return <span className="bc-option-text">{formatDigits(option[language] ?? option.en, language)}</span>
  return <span className="bc-option-text">{formatDigits(String(option), language)}</span>
}

/** The picture or numbers above the choices. */
export function QuestionFigure({ question, language }) {
  const text = TEXT[language] ?? TEXT.en
  if (question.kind === 'numbers') {
    return (
      <ol className="bc-sequence" aria-label={question.prompt[language]}>
        {question.sequence.map((n, i) => <li key={i}>{formatDigits(String(n), language)}</li>)}
        <li className="bc-gap">?<span className="bc-sr"> {text.sequenceGap}</span></li>
      </ol>
    )
  }
  if (question.kind === 'matrix') {
    const label = text.gridLabel + question.grid.flatMap((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? text.emptySquare : cellWords(cell, language)))).join(', ')
    return (
      <div className="bc-matrix" role="img" aria-label={label}>
        {question.grid.flatMap((row, r) => row.map((cell, c) => (
          <div key={`${r}-${c}`} className={`bc-matrix-cell${r === 2 && c === 2 ? ' is-empty' : ''}`}>
            {r === 2 && c === 2 ? <span aria-hidden="true">?</span> : <ShapeGlyph {...cell} />}
          </div>
        )))}
      </div>
    )
  }
  if (question.kind === 'spatial') {
    return <div className="bc-shape-figure" role="img" aria-label={text.shapeLabel(question.shape.length)}><PolyShape cells={question.shape} /></div>
  }
  return null
}
