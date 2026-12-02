import { BaseTenBlock } from '../lessons/BaseTenBlock.jsx'
import { PLACES, MAX_VALUE, totalValue, changeBlock, exchangeBlocks, expandedForm } from './placeValue.js'
import './place-value.css'

export default function Blocks({ blocks, copy, setBlocks, showTotal = true }) {
  const total = totalValue(blocks)
  const edit = Boolean(setBlocks)
  return (
    <div className="place-workspace" aria-label={copy.workspace}>
      <div className="place-columns">
        {PLACES.map((place, index) => {
          const count = blocks[index]
          return (
            <section className="place-column" key={place}>
              <h4>{copy.names[index]}</h4>
              <div className="place-collection" role="img" aria-label={copy.counter(count, copy.blocks[index])} aria-live={edit ? 'polite' : undefined}>
                {count === 0 && <span>{copy.empty}</span>}
                {Array.from({ length: count > 4 ? 1 : count }, (_, item) => <BaseTenBlock key={item} place={place} />)}
                {count > 4 && <span aria-hidden="true">× {count}</span>}
              </div>
              {edit && (
                <div className="place-actions">
                  <button type="button" disabled={count === 0} onClick={() => setBlocks((previous) => changeBlock(previous, index, -1))}>− {copy.remove(place)}</button>
                  <button type="button" disabled={total + place > MAX_VALUE} onClick={() => setBlocks((previous) => changeBlock(previous, index, 1))}>+ {copy.add(place)}</button>
                </div>
              )}
            </section>
          )
        })}
      </div>
      {edit && (
        <>
          <div className="place-trades">
            {[1, 2].map((index) => (
              <button type="button" key={index} disabled={blocks[index] < 10} onClick={() => setBlocks((previous) => exchangeBlocks(previous, index))}>{copy.trade[index - 1]}</button>
            ))}
          </div>
          {showTotal && <p className="place-total" role="status">{copy.total(total, expandedForm(total))} {total === 0 && copy.zero}</p>}
        </>
      )}
    </div>
  )
}
