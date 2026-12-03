// Home-page tile picture: the little blue and orange aeroplane (back view) with a word plate flying at it, like in the game.
// Plain DOM + CSS and an inline vector plane, so three.js is NOT pulled into the home page bundle.
function AircraftArt({ className }) {
  return (
    <svg className={className} viewBox="0 0 120 80" aria-hidden="true" focusable="false">
      {/* stabilisers and wings */}
      <rect x="40" y="52" width="40" height="7" rx="3" fill="#2f9fd6" />
      <rect x="4" y="38" width="112" height="10" rx="4" fill="#2f9fd6" />
      <rect x="4" y="38" width="14" height="10" rx="4" fill="#f28a2e" />
      <rect x="102" y="38" width="14" height="10" rx="4" fill="#f28a2e" />
      {/* fuselage */}
      <ellipse cx="60" cy="46" rx="17" ry="20" fill="#2f9fd6" />
      <rect x="43" y="46" width="34" height="8" fill="#f28a2e" />
      {/* tail fin */}
      <path d="M57 12 L63 12 L64 40 L56 40 Z" fill="#f28a2e" />
      {/* canopy and propeller */}
      <ellipse cx="60" cy="36" rx="9" ry="8" fill="#bfeaf7" stroke="#58bde8" strokeWidth="1.5" />
      <circle cx="60" cy="30" r="12" fill="#dfe7ee" opacity="0.3" />
      {/* wheels */}
      <rect x="46" y="64" width="6" height="9" rx="2" fill="#37424d" />
      <rect x="68" y="64" width="6" height="9" rx="2" fill="#37424d" />
    </svg>
  )
}

export default function SkyTypewriterArt() {
  return (
    <div className="art art-sky-typewriter" aria-hidden="true">
      <span className="art-stw-word"><b>sk</b>y</span>
      <AircraftArt className="art-stw-mochi" />
      <span className="art-stw-key">⌨️</span>
    </div>
  )
}
