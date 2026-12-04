import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { POP_DURATION, advanceWord, pickSpawnPosition, popScale, wordScale } from './wordField.js'
import { useFrame, useThree } from '@react-three/fiber'
import { Html, RoundedBox, Text } from '@react-three/drei'
import { MeshBasicMaterial } from 'three'
// Fredoka Bold (SIL Open Font License, see sky-typewriter/fonts): a round, friendly face that ships with the game,
// so words never wait on (or fail to load from) a font server.
import fredokaUrl from './sky-typewriter/fonts/fredoka-700.woff?url'
import { getSkyTypewriterDifficulty } from './skyTypewriterDifficulty.js'
import { createPacer, pacingFor } from './skyTypewriterPacing.js'

const DEFAULT_WORDS = ['sky', 'bird', 'cloud', 'fly', 'star', 'flower', 'rainbow', 'sunshine', 'butterfly', 'adventure']
const DEFAULT_X_RANGE = [-6, 6]
const DEFAULT_Y_RANGE = [-0.5, 4]

// Every word sits on a dark rounded plate with a white rim, so it reads against sky, cloud and sun alike.
// Each plate colour keeps white letters above a 6:1 contrast.
const PLATE_COLORS = ['#2b4a9a', '#6b3fa0', '#0f6b73', '#a1316b']
const FONT_SIZE = 0.78
const PLATE_HEIGHT = 1.3
// The letters' own material: no tone mapping (it would dim pure white to light grey) and no fog (words always stay crisp).
const TEXT_MATERIAL = new MeshBasicMaterial({ toneMapped: false, fog: false, depthTest: false, depthWrite: false })
// Words are drawn on top of the scenery (a cloud drifting past must never hide one), layered back to front:
// shadow, rim, plate, letters, marker.
const LAYER = { shadow: 20, rim: 21, plate: 22, text: 23, marker: 24 }
const plateMaterial = { transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }

// Per-letter colours (colorRanges) are used by the text shader as they are, as if already linear, so a colour
// has to be given in linear light to look as it should on screen.
const linearHex = (hex) => {
  const channel = (offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255
    return Math.round((value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4) * 255)
  }
  return (channel(1) << 16) | (channel(3) << 8) | channel(5)
}
const TYPED_COLOR = linearHex('#3ddc84') // a bright, clear green
const NEXT_COLOR = linearHex('#ffe45e') // the letter to press next, bright yellow
const ACTIVE_RIM = '#ffd84d'

function WordTarget({ word, registerGroup }) {
  const group = useRef()
  const rim = useRef()
  const [layout, setLayout] = useState(null) // { width, carets } once the letters have been measured
  const length = word.target.length
  const active = word.progressIndex > 0
  const plateColor = PLATE_COLORS[word.id % PLATE_COLORS.length]
  const textWidth = layout?.width ?? length * 0.5
  const plateWidth = textWidth + 1
  // typed letters turn bright green, the letter to press next is yellow, the rest stay white
  // (one text object, so letters keep their spacing; keys are the index where each colour starts)
  const colorRanges = useMemo(() => {
    const typed = word.progressIndex
    if (typed <= 0) return { 0: 0xffffff }
    const ranges = { 0: TYPED_COLOR }
    if (typed < length) ranges[typed] = NEXT_COLOR
    if (typed + 1 < length) ranges[typed + 1] = 0xffffff
    return ranges
  }, [word.progressIndex, length])
  // where the next letter to type sits, for the marker under it
  const next = Math.min(word.progressIndex, length - 1)
  const caret = layout?.carets?.[next * 4] !== undefined
    ? { x: (layout.carets[next * 4] + layout.carets[next * 4 + 1]) / 2, width: Math.abs(layout.carets[next * 4 + 1] - layout.carets[next * 4]) }
    : { x: (next - (length - 1) / 2) * 0.5, width: 0.5 }

  useEffect(() => {
    registerGroup(word.id, group.current)
    return () => registerGroup(word.id, null)
  }, [registerGroup, word.id])

  // the rim of the word being typed breathes a little
  useFrame(({ clock }) => {
    if (rim.current) rim.current.scale.setScalar(active ? 1 + Math.sin(clock.elapsedTime * 7) * 0.018 : 1)
  })

  const onSync = useCallback((troika) => {
    const info = troika?.textRenderInfo
    if (!info?.blockBounds) return
    const width = info.blockBounds[2] - info.blockBounds[0]
    setLayout((previous) => (previous && Math.abs(previous.width - width) < 0.001
      ? previous
      : { width, carets: Array.from(info.caretPositions ?? []) }))
  }, [])

  return (
    <group
      ref={group}
      position={[word.position.x, word.position.y, word.position.z]}
      scale={wordScale(word.position.z)}
      rotation-y={Math.PI}
    >
      {/* the plate waits until the letters are measured, so an empty plate never flies in */}
      <group visible={Boolean(layout)}>
      {/* soft drop shadow, rim, then the plate; all further from the camera than the letters */}
      <mesh position={[0.08, -0.1, -0.26]} renderOrder={LAYER.shadow}>
        <planeGeometry args={[plateWidth + 0.2, PLATE_HEIGHT + 0.2]} />
        <meshBasicMaterial color="#10244a" opacity={0.2} {...plateMaterial} />
      </mesh>
      <group ref={rim} position={[0, 0, -0.2]}>
        <RoundedBox args={[plateWidth + 0.2, PLATE_HEIGHT + 0.2, 0.06]} radius={0.38} smoothness={4} renderOrder={LAYER.rim}>
          <meshBasicMaterial color={active ? ACTIVE_RIM : '#ffffff'} {...plateMaterial} />
        </RoundedBox>
      </group>
      <RoundedBox args={[plateWidth, PLATE_HEIGHT, 0.08]} radius={0.32} smoothness={4} position={[0, 0, -0.1]} renderOrder={LAYER.plate}>
        <meshBasicMaterial color={plateColor} {...plateMaterial} />
      </RoundedBox>
      </group>
      <Text
        font={fredokaUrl}
        fontSize={FONT_SIZE}
        letterSpacing={0.04}
        anchorX="center"
        anchorY="middle"
        color="#ffffff"
        colorRanges={colorRanges}
        outlineColor="#0c1b36"
        outlineWidth={0.022}
        material={TEXT_MATERIAL}
        renderOrder={LAYER.text}
        onSync={onSync}
      >
        {word.target}
      </Text>
      {/* a bar under the letter to press next: bright on the word being typed, soft on the others */}
      <mesh position={[caret.x, -0.5, 0.02]} renderOrder={LAYER.marker}>
        <planeGeometry args={[Math.max(0.3, caret.width * 0.85), 0.07]} />
        <meshBasicMaterial color={active ? ACTIVE_RIM : '#ffffff'} opacity={active ? 1 : 0.6} {...plateMaterial} />
      </mesh>
    </group>
  )
}

function WordSpawner({
  words = DEFAULT_WORDS,
  score = 0,
  runId = 0,
  active = true,
  safe = false, // a safe window (the warm-up, or Free Practice): a missed word is recycled with a soft cue instead of costing a feather
  mode = 'challenge', // 'challenge' or 'practice' (practice paces itself gently)
  practiceSpeed = 'relaxed', // Free Practice only: 'relaxed' or 'normal', changeable while flying
  accuracy = 100, // the run's accuracy, so steady accurate typing can earn a faster pace
  spawnZ = 36,
  despawnZ = -7,
  maxWords = 5,
  xRange = DEFAULT_X_RANGE,
  yRange = DEFAULT_Y_RANGE,
  wordsRef,
  effectsRef,
  onSpawn,
  onPass,
  onMiss, // (word, { shielded }) a word reached the danger zone
  onClock, // (seconds) the run's active seconds, for the warm-up countdown
  onPace, // (sceneryFactor) how fast the sky behind should scroll, 1 = the starting pace
}) {
  const [visibleWords, setVisibleWords] = useState([])
  const records = useRef([])
  const groups = useRef(new Map())
  const renderedProgress = useRef(new Map())
  const flashOverlay = useRef(null)
  const flashStrength = useRef(0)
  const flashColor = useRef('#ff4b55')
  const popping = useRef([]) // finished words that are still playing their pop animation: { word, start }
  const elapsed = useRef(0)
  const pacer = useRef(createPacer(pacingFor(mode, practiceSpeed))) // adaptive speed and spawn gap (skyTypewriterPacing.js), one per run
  const lastSecond = useRef(0)
  const lastScenery = useRef(1)
  const nextId = useRef(0)
  const wordIndex = useRef(0)
  const difficulty = getSkyTypewriterDifficulty(score)
  const scene = useThree((state) => state.scene)
  // On a narrow (portrait) screen words must stay within what can be seen close to the bird,
  // so the sideways spread shrinks with the screen's shape (the camera's view is 45 degrees tall).
  const aspect = useThree((state) => state.size.width / Math.max(1, state.size.height))
  const reach = Math.max(1.4, Math.min(xRange[1], 10 * Math.tan((45 / 2) * (Math.PI / 180)) * aspect * 0.8))
  const spawnXRange = useRef([xRange[0], xRange[1]])
  useEffect(() => {
    spawnXRange.current = [Math.max(xRange[0], -reach), Math.min(xRange[1], reach)]
  }, [reach, xRange])

  // a new run starts with no words on screen (reset during render; the refs reset in the effect)
  const [shownRun, setShownRun] = useState(runId)
  if (shownRun !== runId) {
    setShownRun(runId)
    setVisibleWords([])
  }

  useEffect(() => {
    records.current = []
    groups.current.clear()
    renderedProgress.current.clear()
    popping.current = []
    elapsed.current = 0
    pacer.current = createPacer(pacingFor(mode, practiceSpeed))
    lastSecond.current = 0
    lastScenery.current = 1
    onPace?.(1)
    nextId.current = 0
    wordIndex.current = 0
    if (wordsRef) wordsRef.current = []
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a new run (runId) starts a fresh pacer in the mode it was started in
  }, [runId, wordsRef, onPace])

  // the Relaxed / Normal toggle in Free Practice: the pace eases to the new profile while words keep flying
  useEffect(() => {
    pacer.current.configure(pacingFor(mode, practiceSpeed))
  }, [mode, practiceSpeed])

  useEffect(() => {
    return () => {
      if (wordsRef) wordsRef.current = []
    }
  }, [wordsRef])

  const registerGroup = useCallback((id, group) => {
    if (group) groups.current.set(id, group)
    else groups.current.delete(id)
  }, [])

  useFrame(({ clock }, delta) => {
    flashStrength.current = Math.max(0, flashStrength.current - delta * 2.8)
    if (flashOverlay.current) {
      flashOverlay.current.style.opacity = String(flashStrength.current * 0.5)
      flashOverlay.current.style.background = flashColor.current
    }
    // Paused, game over, victory or start screen: words hold still, nothing spawns, nothing is missed.
    if (!active || !Array.isArray(words) || words.length === 0) return

    const pace = pacer.current
    const step = Math.min(delta, 0.1) // a long frame (tab switch) must not jump the sky
    elapsed.current += step
    let changed = false

    // Adaptive pacing: speed and spawn gap follow how the player is typing (see skyTypewriterPacing.js).
    pace.tick(step, {
      crowd: records.current.filter((word) => !word.completed).length,
      hasWord: records.current.some((word) => !word.completed),
      accuracyPercent: accuracy,
    })
    const wordSpeed = pace.speed
    // report whole seconds (the warm-up countdown) and the scenery speed (in 5% steps) only when they change
    const wholeSeconds = Math.floor(pace.clock)
    if (wholeSeconds !== lastSecond.current) {
      lastSecond.current = wholeSeconds
      onClock?.(wholeSeconds)
    }
    const scenery = Math.round(pace.sceneryFactor * 20) / 20
    if (scenery !== lastScenery.current) {
      lastScenery.current = scenery
      onPace?.(scenery)
    }

    for (const word of records.current) {
      if (word.completed) {
        changed = true
        continue
      }
      const z = advanceWord(word, wordSpeed * step)
      const group = groups.current.get(word.id)
      if (group) {
        group.position.z = z
        group.scale.setScalar(wordScale(z))
      }
      if (renderedProgress.current.get(word.id) !== word.progressIndex) {
        renderedProgress.current.set(word.id, word.progressIndex)
        pace.noteActivity() // a key was typed: the player is not idle
        changed = true
      }
    }

    const missed = records.current.filter((word) => !word.completed && word.position.z <= despawnZ)
    if (missed.length) {
      const bird = scene.getObjectByName('PlayerAircraft3D')
      let costly = false
      missed.forEach((word) => {
        // after a lost feather there is a short recovery window in which further misses are free
        const shielded = pace.takeMiss({ warmUp: safe })
        if (!safe && !shielded) costly = true
        if (safe && effectsRef) {
          // safe window: a soft puff where the word melts away, no red flash
          effectsRef.current.push({ kind: 'puff', position: { x: word.position.x, y: word.position.y, z: 1.5 } })
        }
        onMiss?.(word, { shielded })
      })
      flashColor.current = costly ? '#ff4b55' : '#ffffff' // red for a lost feather, soft white otherwise
      if (costly) {
        flashStrength.current = 1 // red flash and a wobble: a feather was lost
        if (bird) bird.userData.hurt = clock.elapsedTime
      } else {
        flashStrength.current = Math.max(flashStrength.current, safe ? 0.35 : 0.5) // a gentler flash, no wobble
      }
    }

    // a finished word leaves the live list at once (it can no longer be typed), but its pill stays on screen to play a short pop
    const finished = records.current.filter((word) => word.completed)
    finished.forEach((word) => {
      pace.recordWord({ length: word.target.length, spawnedAt: word.spawnedAt }) // a typing-speed sample for the rolling WPM
      popping.current.push({ word: { ...word, progressIndex: word.target.length, position: { ...word.position } }, start: clock.elapsedTime })
    })
    const removed = records.current.filter((word) => word.completed || word.position.z <= despawnZ)
    if (removed.length) {
      records.current.splice(
        0,
        records.current.length,
        ...records.current.filter((word) => !word.completed && word.position.z > despawnZ),
      )
      missed.forEach((word) => onPass?.(word))
      removed.forEach((word) => renderedProgress.current.delete(word.id))
      changed = true
    }

    // pop animation: the pill swells to 1.35x, then shrinks to nothing (popScale), still drifting towards the aircraft
    if (popping.current.length) {
      popping.current = popping.current.filter((entry) => {
        const progress = (clock.elapsedTime - entry.start) / POP_DURATION
        if (progress >= 1) return false
        entry.word.position.z -= wordSpeed * step
        const group = groups.current.get(entry.word.id)
        if (group) {
          group.position.z = entry.word.position.z
          group.scale.setScalar(wordScale(entry.word.position.z) * popScale(progress))
        }
        return true
      })
      changed = true // keeps the list in step so the pill unmounts when its pop ends
    }

    const interval = pace.spawnInterval
    if (elapsed.current >= interval && records.current.length < maxWords) {
      elapsed.current %= interval
      // longer words come with the score, but a slow pace keeps them short for longer (pacer.maxMinWordLength)
      const minLength = pace.maxMinWordLength(difficulty.minWordLength)
      const eligibleWords = words.filter((word) => (
        String(word).length >= minLength
      ))
      const wordPool = eligibleWords.length ? eligibleWords : words
      const target = wordPool[wordIndex.current % wordPool.length]
      wordIndex.current += 1
      const word = {
        id: nextId.current++,
        target: String(target),
        progressIndex: 0,
        spawnedAt: pace.clock,
        position: pickSpawnPosition(records.current, spawnXRange.current, yRange, spawnZ),
      }
      records.current.push(word)
      renderedProgress.current.set(word.id, word.progressIndex)
      onSpawn?.(word)
      changed = true
    } else if (elapsed.current >= interval) {
      elapsed.current = interval
    }
    if (changed) {
      // React gets a snapshot; the live records stay owned by this frame loop (never mutate state)
      setVisibleWords([
        ...records.current.map((word) => ({ ...word, position: { ...word.position } })),
        ...popping.current.map(({ word }) => ({ ...word, position: { ...word.position } })), // same ids, so a popping pill never remounts
      ])
      if (wordsRef) wordsRef.current = [...records.current]
    }
  })

  return (
    <>
      {visibleWords.map((word) => (
        <WordTarget key={word.id} word={word} registerGroup={registerGroup} />
      ))}
      <Html fullscreen>
        <div
          ref={flashOverlay}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: '#ff4b55',
            opacity: 0,
            pointerEvents: 'none',
          }}
        />
      </Html>
    </>
  )
}

export default memo(WordSpawner)
