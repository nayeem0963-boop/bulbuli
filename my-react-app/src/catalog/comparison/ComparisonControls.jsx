import './comparison.css'

export function Collection({ value, copy }) {
  return (
    <div className="compare-dots" role="img" aria-label={copy.dots(value)}>
      {value === 0 && <span>{copy.empty}</span>}
      {Array.from({ length: value }, (_, index) => <span className="compare-dot" aria-hidden="true" key={index} />)}
    </div>
  )
}

export function OrderChoices({ question, selection, update, locked, copy }) {
  return (
    <fieldset className="compare-choices" disabled={locked}>
      <legend>{question.descending ? copy.desc : copy.asc}</legend>
      <div className="compare-buttons">
        {question.values.map((value) => {
          const selected = selection.includes(value)
          return (
            <button key={value} type="button" aria-disabled={selected} onClick={() => { if (!selected) update([...selection, value]) }}>
              {value}
            </button>
          )
        })}
      </div>
      <p role="status">{copy.selected} · {selection.length ? selection.join(' → ') : '—'}</p>
      <button type="button" disabled={!selection.length} onClick={() => update([])}>{copy.clear}</button>
    </fieldset>
  )
}
