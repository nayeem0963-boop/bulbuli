/**
 * SkyTypewriter 3D: everything that needs three.js, in one lazily loaded chunk.
 *
 * SkyTypewriterGame.jsx (the screen: start card, typing, results) loads with the game and shows
 * at once. This module (the <Canvas>, sky, Bulbuli and the word spawner, plus three.js, R3F,
 * drei <Text>/troika) arrives behind it, under a <GameViewport> spinner. The spinner stays until
 * the first frame is drawn, so the shader compile for the 2048 shadow map doesn't show as a
 * frozen canvas.
 *
 * Same props as before the split: the canvas props of SkyTypewriter3D plus what its three
 * children took. The <Canvas> still stays mounted across Play Again (no WebGL context churn).
 *
 * @typedef {object} SkyTypewriterSceneProps
 * @property {string} [className]
 * @property {{ current: Array<object> }} effectsRef   hit-beam events, drained by WordHitEffects
 * @property {number} score
 * @property {number} lives
 * @property {number} combo
 * @property {boolean} paused
 * @property {string} status                           SKY_TYPEWRITER_STATUS value
 * @property {() => void} onTogglePause
 * @property {{ seconds: number, words: number }} warmUpLeft  what is left of the warm-up
 * @property {{ id: number, kind: string }|null} notice  latest HUD toast
 * @property {number} worldSpeed                       InfiniteSkyEnvironment scroll speed
 * @property {string[]} words                          word list for WordSpawner
 * @property {number} runId                            new id = WordSpawner clears the sky
 * @property {boolean} active                          words move / spawn only while true
 * @property {{ current: Array<object> }} wordsRef     live words, read by useWordTyping
 * @property {boolean} warmUp                         the warm-up window is open (HUD badge)
 * @property {boolean} safe                           misses are free: the warm-up, or Free Practice
 * @property {'challenge'|'practice'} mode
 * @property {'relaxed'|'normal'} practiceSpeed        Free Practice pace, changeable while flying
 * @property {() => void} [onEndPractice]
 * @property {(speed: string) => void} [onPracticeSpeed]
 * @property {object} [hudLabels]                      translated HUD strings (mode badge, speed, End Practice)
 * @property {number} accuracy                         run accuracy (percent), lets steady typing earn a faster pace
 * @property {(word: object, info: { shielded: boolean }) => void} onMiss
 * @property {(seconds: number) => void} onClock       the run's active seconds
 * @property {(factor: number) => void} onPace         scenery speed factor from the pacer
 * @property {string} [loadingLabel]                   spinner text until the first frame
 */
import { useCallback, useRef, useState } from 'react'
import GameLoadingSpinner from '../../components/game/GameLoadingSpinner.jsx'
import SceneReady from '../../components/game/SceneReady.jsx'
import InfiniteSkyEnvironment from '../InfiniteSkyEnvironment.jsx'
import PlayerAircraft3D from '../PlayerAircraft3D.jsx'
import SkyTypewriterHUD from '../SkyTypewriterHUD.jsx'
import SkyTypewriter3D from '../SkyTypewriter3D.jsx'
import WingtipLines from '../WingtipLines.jsx'
import WordSpawner from '../WordSpawner.jsx'

/** @param {SkyTypewriterSceneProps} props */
export default function SkyTypewriterScene({
  className,
  effectsRef,
  score,
  lives,
  combo,
  paused,
  status,
  onTogglePause,
  warmUpLeft,
  notice,
  worldSpeed,
  words,
  runId,
  active,
  wordsRef,
  warmUp,
  safe,
  mode,
  practiceSpeed,
  onEndPractice,
  onPracticeSpeed,
  hudLabels,
  accuracy,
  onMiss,
  onClock,
  onPace,
  loadingLabel,
}) {
  const flashRef = useRef(null) // the missed-word flash, a plain overlay (not drei's <Html>, which could not be unmounted cleanly)
  const [ready, setReady] = useState(false)
  const markReady = useCallback(() => setReady(true), [])

  return (
    <>
      <SkyTypewriter3D
        className={className}
        effectsRef={effectsRef}
      >
        <InfiniteSkyEnvironment speed={worldSpeed} />
        <PlayerAircraft3D />
        <WingtipLines speed={worldSpeed} />
        <WordSpawner
          words={words}
          score={score}
          runId={runId}
          active={active}
          wordsRef={wordsRef}
          effectsRef={effectsRef}
          flashRef={flashRef}
          safe={safe}
          mode={mode}
          practiceSpeed={practiceSpeed}
          accuracy={accuracy}
          onMiss={onMiss}
          onClock={onClock}
          onPace={onPace}
        />
        <SceneReady onReady={markReady} />
      </SkyTypewriter3D>
      <div ref={flashRef} className="stw-flash" aria-hidden="true" />
      {/* the stats are a plain overlay next to the canvas, not drei's <Html fullscreen>, whose position depended on the
          page layout at mount and could end up shifted above the canvas and cut off */}
      <SkyTypewriterHUD
        score={score}
        lives={lives}
        combo={combo}
        paused={paused}
        status={status}
        warmUp={warmUp}
        mode={mode}
        practiceSpeed={practiceSpeed}
        onEndPractice={onEndPractice}
        onPracticeSpeed={onPracticeSpeed}
        labels={hudLabels}
        warmUpLeft={warmUpLeft}
        notice={notice}
        onTogglePause={onTogglePause}
      />
      {!ready && <GameLoadingSpinner label={loadingLabel} fill delayMs={0} />}
    </>
  )
}
