import './counting.css'

export function Apple({ label }) {
  return (
    <svg viewBox="0 0 40 40" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d="M20 13c-8-7-17-1-16 8 1 9 5 15 10 15 3 0 4-2 6-2s3 2 6 2c5 0 9-6 10-15 1-9-8-15-16-8Z" fill="#ed564f" stroke="#7e302b" strokeWidth="2" />
      <path d="M9 19c1-3 3-4 5-4" fill="none" stroke="#ffb0a0" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 13c0-4 1-7 3-9m-2 5c2-4 6-5 10-4-1 4-6 6-10 4Z" fill="#639b4a" stroke="#365c31" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export default function Basket({ count, copy, numbered = false }) {
  if (count === 0) return <p className="counting-basket counting-empty">{copy.empty}</p>
  return (
    <ul className={numbered ? "counting-basket counting-basket-numbered" : "counting-basket"} role="list" aria-label={copy.collection}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} data-counting-object>
          {numbered && <span className="counting-apple-number" aria-hidden="true">{index + 1}</span>}
          <Apple label={copy.apple} />
        </li>
      ))}
    </ul>
  )
}
