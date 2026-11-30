import { tickPosition } from './numberLines.js'
import './number-lines.css'

export default function NumberLine({ max, position, previous = null, hidden = false, copy }) {
  const x = (value) => tickPosition(value, max, 17, 503)
  const description = hidden ? copy.unknownMarker(position) : copy.marker(position)
  const direction = previous < position ? 1 : -1
  const end = x(position)
  return (
    <svg className="number-line" viewBox="0 0 520 92" role="img" aria-label={`${copy.line(max)} ${description}`}>
      <path className="number-axis" d="M17 49H503" />
      {Array.from({ length: max + 1 }, (_, value) => (
        <g key={value} transform={`translate(${x(value)} 0)`}>
          <path className="number-tick" d="M0 44v10" />
          {(max <= 10 || value % 2 === 0) && !(hidden && value === position) && <text y="77">{value}</text>}
        </g>
      ))}
      {previous !== null && (
        <path className="number-jump" d={`M${x(previous)} 20H${end}m${-7 * direction} -6l${7 * direction} 6l${-7 * direction} 6`} />
      )}
      <path className="number-marker" d={`M${end - 6} 31h12l-6 10Z`} />
      {hidden && <text className="number-blank" x={end} y="77">?</text>}
    </svg>
  )
}
