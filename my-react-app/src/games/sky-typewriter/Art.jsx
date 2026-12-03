import { MochiArt } from '../../avatars/BirdArt.jsx'

// Home-page tile picture: Mochi with a word plate flying at her, like in the game. Plain DOM + CSS and a vector
// bird, so three.js is NOT pulled into the home page bundle (it loads only when the game is opened).
export default function SkyTypewriterArt() {
  return (
    <div className="art art-sky-typewriter" aria-hidden="true">
      <span className="art-stw-word"><b>sk</b>y</span>
      <MochiArt className="art-stw-mochi" />
      <span className="art-stw-key">⌨️</span>
    </div>
  )
}
