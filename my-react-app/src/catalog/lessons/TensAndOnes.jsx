import { BaseTenBlock } from './BaseTenBlock.jsx'
import { totalValue } from '../place-value/placeValue.js'
import '../exchange-a-ten/exchange-a-ten.css'

export default function TensAndOnes({ value, copy, showHundreds = false }) {
  const [, tens, ones] = value
  const total = totalValue(value)
  const places = [[10, tens, copy.tens], [1, ones, copy.ones]]
  if (showHundreds) places.unshift([100, value[0], copy.hundreds])
  return (
    <div className={showHundreds ? "exchange-blocks has-hundreds" : "exchange-blocks"} role="img" aria-label={showHundreds ? copy.allBlocks(value, total) : copy.blocks(tens, ones, total)}>
      {places.map(([denomination, count, label]) => (
        <div key={denomination} aria-hidden="true">
          <strong>{label} · {count}</strong>
          <div className={`exchange-tiles is-${denomination}`}>
            {Array.from({ length: count }, (_, index) => <BaseTenBlock key={index} place={denomination} />)}
          </div>
        </div>
      ))}
    </div>
  )
}
