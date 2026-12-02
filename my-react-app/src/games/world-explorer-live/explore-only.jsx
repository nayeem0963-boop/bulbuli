/**
 * Explore-only World Explorer entry.
 *
 * This entry deliberately has no learning adapter, policy, content, progress, XP, Supabase,
 * station, or report imports. It shares the production biome data, player/camera controller and
 * ExpeditionCanvas with the learning experience; the renderer hides station markers here.
 */
import { lazy, Suspense, useRef, useState } from 'react'
import GestureControls from '../world-explorer/GestureControls.jsx'
import { BIOMES, EXPLORE_BIOME_IDS } from '../world-explorer/biomes/index.js'
import { EXPEDITIONS } from '../world-explorer/biomes/expeditions.js'
import { useInputState, useKeyboardInput } from '../skyward-explorer/input.js'
import { useFullscreen } from '../../shared/hooks/useFullscreen.js'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion.js'
import '../world-explorer/world-explorer.css'
import './explore-only.css'

const ExpeditionCanvas = lazy(() => import('../world-explorer/ExpeditionCanvas.jsx'))

const EXPLORE_TEXT = Object.freeze({
  en: {
    title: 'World Explorer',
    intro: 'Choose a place and explore freely. Exploration is available now; it does not award XP.',
    noXp: 'Explore-only mode · No XP or learning progress is awarded.',
    explore: 'Explore',
    back: 'Choose another place',
    badge: 'Explore only · No XP',
    controls: 'Move: W A S D or arrow keys · Fly up: hold W / ↑ / Space · Turn camera: Q / E',
    controlHint: 'Move: W A S D / arrows · Turn: Q E · Fly: hold Space or W',
    fullscreen: 'Full screen',
    exitFullscreen: 'Exit full screen',
    darkMode: 'Dark',
    lightMode: 'Light',
    moveForward: 'Move forward', moveBack: 'Move back', moveLeft: 'Move left', moveRight: 'Move right', fly: 'Hold to fly', land: 'Stop flying',
    cameraLeft: 'Turn camera left', cameraRight: 'Turn camera right',
    loading: 'Loading the map…',
    noWebgl: '3D is not available on this device.',
    canvas: (name) => `3D map of ${name}. Explore freely with the movement controls.`,
    gestures: {
      label: 'Touch controls: drag on the left to move, swipe on the right to turn, tap or flick up to fly, flick down to land',
      left: 'Drag to move',
      right: 'Swipe to turn · tap to fly · flick down to land',
      useButtons: 'Buttons',
      useGestures: 'Gestures',
      switchTo: 'Switch the touch controls',
    },
  },
  bn: {
    title: 'ওয়ার্ল্ড এক্সপ্লোরার',
    intro: 'একটি জায়গা বেছে নিয়ে নিজের মতো ঘুরে দেখো। এখনই ঘোরা যাবে; এতে XP পাওয়া যাবে না।',
    noXp: 'শুধু ঘোরার মোড · কোনো XP বা শেখার অগ্রগতি যোগ হবে না।',
    explore: 'ঘুরে দেখো',
    back: 'অন্য জায়গা বেছে নাও',
    badge: 'শুধু ঘোরার মোড · XP নেই',
    controls: 'চলো: W A S D বা তীর চাবি · ওড়ো: W / ↑ / Space চেপে ধরো · ক্যামেরা ঘোরাও: Q / E',
    controlHint: 'চলো: W A S D / তীর · ঘোরাও: Q E · Space বা W চেপে উড়ো',
    fullscreen: 'পুরো পর্দা',
    exitFullscreen: 'পুরো পর্দা থেকে বের হও',
    darkMode: 'রাত',
    lightMode: 'দিন',
    moveForward: 'সামনে চলো', moveBack: 'পেছনে চলো', moveLeft: 'বাঁয়ে চলো', moveRight: 'ডানে চলো', fly: 'উড়তে চেপে ধরো', land: 'ওড়া থামাও',
    cameraLeft: 'ক্যামেরা বাঁয়ে ঘোরাও', cameraRight: 'ক্যামেরা ডানে ঘোরাও',
    loading: 'মানচিত্র তৈরি হচ্ছে…',
    noWebgl: 'এই যন্ত্রে ৩ডি চালু নেই।',
    canvas: (name) => `${name}-এর ৩ডি মানচিত্র। নিয়ন্ত্রণ দিয়ে নিজের মতো ঘুরে দেখো।`,
    gestures: {
      label: 'স্পর্শ নিয়ন্ত্রণ: চলতে বাঁয়ে টানো, ঘোরাতে ডানে সোয়াইপ করো, উড়তে টোকা বা ওপরের দিকে টানো, নামতে নিচে টানো',
      left: 'চলতে টানো',
      right: 'ঘোরাতে সোয়াইপ · উড়তে টোকা · নামতে নিচে টানো',
      useButtons: 'বোতাম',
      useGestures: 'ইশারা',
      switchTo: 'স্পর্শ নিয়ন্ত্রণ বদলাও',
    },
  },
})

const noop = () => {}

function ExploreTouchPad({ inputRef, labels }) {
  const hold = (axis, value) => ({
    onPointerDown: (event) => { event.preventDefault(); inputRef.current[axis] = value },
    onPointerUp: () => { inputRef.current[axis] = 0 },
    onPointerLeave: () => { inputRef.current[axis] = 0 },
    onPointerCancel: () => { inputRef.current[axis] = 0 },
  })
  const flight = (value) => ({
    onPointerDown: (event) => { event.preventDefault(); inputRef.current.touchFly = value },
    onPointerUp: () => { inputRef.current.touchFly = false },
    onPointerLeave: () => { inputRef.current.touchFly = false },
    onPointerCancel: () => { inputRef.current.touchFly = false },
  })
  const turn = (value) => ({
    onPointerDown: (event) => { event.preventDefault(); inputRef.current.touchTurn = value },
    onPointerUp: () => { inputRef.current.touchTurn = 0 },
    onPointerLeave: () => { inputRef.current.touchTurn = 0 },
    onPointerCancel: () => { inputRef.current.touchTurn = 0 },
  })
  return (
    <div className="wx-explore-touch" aria-label={labels.gestures.label}>
      <div className="wx-explore-dpad">
        <button type="button" aria-label={labels.moveForward} {...hold('touchY', 1)}>▲</button>
        <button type="button" aria-label={labels.moveLeft} {...hold('touchX', -1)}>◀</button>
        <button type="button" aria-label={labels.moveRight} {...hold('touchX', 1)}>▶</button>
        <button type="button" aria-label={labels.moveBack} {...hold('touchY', -1)}>▼</button>
      </div>
      <button type="button" className="wx-explore-fly" aria-label={labels.fly} {...flight(true)}>⤒</button>
      <button type="button" className="wx-explore-land" aria-label={labels.land} {...flight(false)}>⤓</button>
      <button type="button" className="wx-explore-turn-left" aria-label={labels.cameraLeft} {...turn(-1)}>↶</button>
      <button type="button" className="wx-explore-turn-right" aria-label={labels.cameraRight} {...turn(1)}>↷</button>
    </div>
  )
}

function initialDark() {
  if (typeof window === 'undefined') return false
  try {
    const saved = window.localStorage.getItem('bulbuli.theme')
    if (saved === 'dark' || saved === 'light') return saved === 'dark'
  } catch { /* storage unavailable */ }
  return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
}

export default function WorldExplorerExploreOnly({ language = 'en' }) {
  const lang = language === 'bn' ? 'bn' : 'en'
  const labels = EXPLORE_TEXT[lang]
  const [biomeId, setBiomeId] = useState(null)
  const [dark, setDark] = useState(initialDark)
  const frameRef = useRef(null)
  const inputRef = useInputState()
  const activeRef = useRef(true)
  const teleportRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const { isFullscreen, isFilled, toggle: toggleFullscreen, exit: exitFullscreen } = useFullscreen(frameRef, { escapeExitsFallback: false })
  useKeyboardInput(inputRef, activeRef)

  const selected = EXPEDITIONS.find((item) => item.id === biomeId)
  const biome = biomeId ? BIOMES[biomeId] : null

  if (!selected || !biome) {
    return (
      <main className="wx wx-explore-only" lang={lang}>
        <header className="wx-header">
          <h1>{labels.title}</h1>
          <p className="wx-muted">{labels.intro}</p>
          <p className="wx-notice" role="status">{labels.noXp}</p>
        </header>
        <section className="wx-cards" aria-label={labels.title}>
          {EXPLORE_BIOME_IDS.map((id) => {
            const item = EXPEDITIONS.find((entry) => entry.id === id)
            return (
              <article className="wx-card wx-explore-card" key={id} data-biome={id}>
                <span className="wx-card-icon" aria-hidden="true">{item.icon}</span>
                <h2>{item.name[lang]}</h2>
                <p className="wx-muted">{item.blurb[lang]}</p>
                <button type="button" className="wx-primary" onClick={() => setBiomeId(id)}>{labels.explore}</button>
              </article>
            )
          })}
        </section>
      </main>
    )
  }

  return (
    <main className="wx wx-explore-only" lang={lang}>
      <section ref={frameRef} className={`wx-expedition wx-arcade wx-explore-frame${isFilled ? ' is-filled' : ''}${isFullscreen ? ' is-fullscreen' : ''}`} aria-label={labels.title}>
        <div className="wx-stage">
          <Suspense fallback={<p className="wx-loading" role="status">{labels.loading}</p>}>
            <ExpeditionCanvas
              key={biome.id}
              biome={biome}
              dark={dark}
              inputRef={inputRef}
              activeRef={activeRef}
              teleportRef={teleportRef}
              onNear={noop}
              onSafety={noop}
              near={null}
              completed={[]}
              reducedMotion={reducedMotion}
              label={labels.canvas(selected.name[lang])}
              noWebglMessage={labels.noWebgl}
              stationLabel={() => ''}
              paused={false}
              showStations={false}
            />
          </Suspense>
          <div className="wx-hud-top wx-explore-hud">
            <div className="wx-hud-card wx-hud-title">
              <span className="wx-hud-icon" aria-hidden="true">{selected.icon}</span>
              <div>
                <h1>{selected.name[lang]}</h1>
                <span className="wx-explore-badge">{labels.badge}</span>
              </div>
            </div>
            <div className="wx-hud-actions" role="toolbar" aria-label={labels.title}>
              <button type="button" className="wx-pill" onClick={toggleFullscreen} aria-pressed={isFullscreen || isFilled}>
                {isFullscreen || isFilled ? labels.exitFullscreen : labels.fullscreen}
              </button>
              <button type="button" className="wx-pill" onClick={() => setDark((value) => !value)} aria-pressed={dark}>
                {dark ? labels.lightMode : labels.darkMode}
              </button>
              <button type="button" className="wx-pill wx-pill-leave" onClick={() => { if (isFullscreen || isFilled) exitFullscreen(); setBiomeId(null) }}>
                {labels.back}
              </button>
            </div>
          </div>
          <div className="wx-hud-bottom wx-explore-bottom">
            <div className="wx-hud-card wx-hud-keys">{labels.controlHint}</div>
          </div>
          <GestureControls inputRef={inputRef} text={labels} active />
          <ExploreTouchPad inputRef={inputRef} labels={labels} />
        </div>
      </section>
    </main>
  )
}
