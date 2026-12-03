// Home-page tile picture: the songbird (back view, wings spread) with a word plate flying at it, like in the game.
// Plain DOM + CSS and an inline vector bird, so three.js is NOT pulled into the home page bundle.
function SongbirdArt({ className }) {
  const wingBack = '#8a6a6f'
  const wing = '#a07c80'
  const wingLight = '#bf9ca0'
  return (
    <svg className={className} viewBox="0 0 120 100" aria-hidden="true" focusable="false">
      {/* tail feathers */}
      {[-34, -17, 0, 17, 34].map((angle) => (
        <ellipse key={angle} cx="60" cy="86" rx="5" ry="15" fill="#b58b90" transform={`rotate(${angle} 60 66)`} />
      ))}
      {/* wings: long feathers fanned out, short ones over them */}
      {[1, -1].map((side) => (
        <g key={side} transform={side === -1 ? 'translate(120 0) scale(-1 1)' : undefined}>
          {[[-22, 52], [-12, 50], [-2, 46], [8, 40]].map(([angle, len], index) => (
            <ellipse key={angle} cx="84" cy="44" rx={len / 2} ry="6" fill={index < 2 ? wingBack : wing} transform={`rotate(${angle} 74 46) translate(${len / 2 - 4} 0)`} />
          ))}
          <ellipse cx="80" cy="46" rx="14" ry="7" fill={wingLight} transform="rotate(-6 74 46)" />
          <ellipse cx="86" cy="42" rx="11" ry="6" fill={wingLight} transform="rotate(-14 74 46)" />
        </g>
      ))}
      {/* body, rump patch, head with crest and cheek */}
      <ellipse cx="60" cy="58" rx="24" ry="24" fill="#d2a4a8" />
      <ellipse cx="60" cy="76" rx="14" ry="6" fill="#ff6256" />
      <circle cx="60" cy="34" r="17" fill="#6e575c" />
      <path d="M54 20 L60 4 L63 20 Z" fill="#6e575c" />
      <path d="M60 22 L68 8 L67 24 Z" fill="#6e575c" />
      <ellipse cx="46" cy="38" rx="4" ry="6" fill="#ff6256" />
    </svg>
  )
}

export default function SkyTypewriterArt() {
  return (
    <div className="art art-sky-typewriter" aria-hidden="true">
      <span className="art-stw-word"><b>sk</b>y</span>
      <SongbirdArt className="art-stw-mochi" />
      <span className="art-stw-key">⌨️</span>
    </div>
  )
}
