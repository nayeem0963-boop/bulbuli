import './base-ten-block.css'

export function BaseTenBlock({ place }) {
  const columns = place === 1 ? 1 : 10
  const rows = place === 100 ? 10 : 1
  const lines = [
    ...Array.from({ length: columns - 1 }, (_, i) => `M${i + 1} 0v${rows}`),
    ...Array.from({ length: rows - 1 }, (_, i) => `M0 ${i + 1}h${columns}`),
  ].join('')
  return (
    <svg className="base-ten-block" aria-hidden="true" viewBox={`0 0 ${columns} ${rows}`} width={columns * 9} height={rows * 9} style={{ '--block-columns': columns }}>
      <rect width={columns} height={rows} rx=".12" />
      <path d={lines} />
    </svg>
  )
}
