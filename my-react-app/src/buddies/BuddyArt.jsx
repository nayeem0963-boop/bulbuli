import { MochiArt } from '../avatars/BirdArt.jsx'

// The invite card's picture: Mochi waving next to a little pink friend, with toys floating around them
// (a book, maths tiles, a palette, music, sparkles). Pure SVG and CSS, no image files.
function Pip() {
  return (
    <svg className="buddy-art-pip" viewBox="0 0 120 130" aria-hidden="true" focusable="false">
      <ellipse cx="46" cy="124" rx="11" ry="5" fill="#f3c15e" />
      <ellipse cx="74" cy="124" rx="11" ry="5" fill="#f3c15e" />
      <ellipse cx="60" cy="88" rx="38" ry="34" fill="#f6a9c4" />
      <ellipse cx="60" cy="94" rx="24" ry="22" fill="#fff0f5" />
      <ellipse cx="24" cy="90" rx="9" ry="19" fill="#f08fb2" transform="rotate(12 24 90)" />
      <ellipse cx="96" cy="90" rx="9" ry="19" fill="#f08fb2" transform="rotate(-12 96 90)" />
      <ellipse cx="50" cy="14" rx="6" ry="11" fill="#f08fb2" transform="rotate(-14 50 14)" />
      <ellipse cx="70" cy="14" rx="6" ry="11" fill="#f08fb2" transform="rotate(14 70 14)" />
      <circle cx="60" cy="46" r="34" fill="#f6a9c4" />
      <ellipse cx="60" cy="52" rx="25" ry="18" fill="#fff0f5" />
      <ellipse cx="36" cy="56" rx="6" ry="3.6" fill="#ff8fb0" opacity=".65" />
      <ellipse cx="84" cy="56" rx="6" ry="3.6" fill="#ff8fb0" opacity=".65" />
      {[48, 72].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="46" rx="5.6" ry="7.4" fill="#263343" />
          <circle cx={x - 1.8} cy="43" r="2" fill="#fffdf5" />
        </g>
      ))}
      <path d="M54 55q6-3 12 0l-6 7Z" fill="#f4bf52" />
    </svg>
  )
}

const Sparkle = ({ className }) => (
  <svg className={`buddy-art-bit ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6Z" fill="#ffd34d" />
  </svg>
)

export default function BuddyArt() {
  return (
    <div className="buddy-art" aria-hidden="true">
      <span className="buddy-art-bit buddy-art-book" />
      <span className="buddy-art-bit buddy-art-math">+ ×</span>
      <span className="buddy-art-bit buddy-art-palette" />
      <span className="buddy-art-bit buddy-art-note">♪</span>
      <Sparkle className="buddy-art-spark-a" />
      <Sparkle className="buddy-art-spark-b" />
      <MochiArt className="buddy-art-mochi" animated />
      <Pip />
    </div>
  )
}
