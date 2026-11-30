import { BaseTenBlock } from './BaseTenBlock.jsx'
import { totalValue } from '../place-value/placeValue.js'
import '../exchange-a-ten/exchange-a-ten.css'

export default function TensAndOnes({ value, copy }) {
  const [, tens, ones] = value
  return (
    <div className="exchange-blocks" role="img" aria-label={copy.blocks(tens, ones, totalValue(value))}>
      {[[10, tens, copy.tens], [1, ones, copy.ones]].map(([denomination, count, label]) => (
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
