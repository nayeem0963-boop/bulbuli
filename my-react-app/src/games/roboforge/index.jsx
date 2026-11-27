import { Component, lazy, Suspense, useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GameFullscreenButton } from '../../arcade/GameFullscreen.jsx'
import { useGameProgress } from '../../hooks/useGameProgress.js'
import { formatDigits } from '../../utils/mathHeroText.js'
import { BLUEPRINTS, SIZE, TOOLS, blueprint, clearBuild, command, editBuild, keyOf, startTest } from './engine.js'
import { TEXT } from './text.js'
import './roboforge.css'

const Scene = lazy(() => import('./Scene.jsx'))
const GAME_ID = 'roboforge-3d'
const ICONS = { cube: '▰', ramp: '◢', bridge: '▬', bounce: '✦', core: '◆', start: '🤖', erase: '×', empty: '·' }
const ARROWS = ['↑', '→', '↓', '←']
const DIRECTIONS = ['north', 'east', 'south', 'west']
const XP = 25
const STARS = 3

class PreviewBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { console.error('RoboForge 3D preview failed.', error) }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export default function RoboForge3D({ playerId, language }) {
  const text = TEXT[language] ?? TEXT.en
  const { games, saveGameResult, storageError } = useGameProgress(playerId)
  const [build, setBuild] = useState(() => blueprint('step'))
  const [tool, setTool] = useState('cube')
  const [round, setRound] = useState(null)
  const [message, setMessage] = useState('')
  const [lost, setLost] = useState(false)
  const roundRef = useRef(null)
  const onLost = useCallback(() => setLost(true), [])
  const number = (value) => formatDigits(String(value), language)
  const fallback = <div className="forge-preview-fallback" role="status">{text.fallback}</div>
  const chooseBlueprint = (id) => {
    setBuild(blueprint(id))
    roundRef.current = null
    setRound(null)
    setMessage('')
  }
  const edit = (x, z) => {
    const result = editBuild(build, tool, x, z)
    setBuild(result.build)
    setMessage(result.error ?? '')
  }
  const play = () => {
    const next = startTest(build)
    if (!next) { setMessage('noCores'); return }
    roundRef.current = next
    setRound(next)
    setMessage('')
  }
  const runCommand = (action) => {
    const current = roundRef.current
    if (!current || current.status !== 'playing') return
    const next = command(build, current, action)
    roundRef.current = next
    setRound(next)
    if (next.status === 'complete') {
      saveGameResult(GAME_ID, (previous) => ({
        ...previous,
        plays: (previous.plays ?? 0) + 1,
        bestStars: { ...previous.bestStars, [build.id]: Math.max(previous.bestStars?.[build.id] ?? 0, STARS) },
      }), XP)
    }
  }
  const editAgain = () => { roundRef.current = null; setRound(null); setMessage('') }
  const nextBlueprint = () => {
    const ids = Object.keys(BLUEPRINTS)
    chooseBlueprint(ids[(ids.indexOf(build.id) + 1) % ids.length])
  }

  return (
    <div className="forge" lang={language}>
      <header className="forge-header game-fs-header">
        <div><p className="forge-eyebrow">{text.intro}</p><h1>{text.title}</h1><p>{text.description}</p></div>
        <GameFullscreenButton />
      </header>
      {storageError && <p className="forge-error" role="alert">{storageError}</p>}
      <div className="forge-layout">
        <section className="forge-panel" aria-label={text.view}>
          <h2>{text.view}</h2>
          <div className="forge-preview">
            {lost ? fallback : <PreviewBoundary fallback={<div className="forge-preview-fallback" role="status">{text.previewError}</div>}>
              <Suspense fallback={<div className="forge-preview-fallback">{text.loading}</div>}>
                <Scene build={build} round={round} onLost={onLost} fallback={fallback} />
              </Suspense>
            </PreviewBoundary>}
          </div>
          <div className="forge-learn"><strong>{text.learn}</strong> {text.takeaway}</div>
        </section>
        <section className="forge-panel" aria-label={text.grid}>
          {!round && <>
            <h2>{text.blueprints}</h2>
            <div className="forge-options">
              {Object.keys(BLUEPRINTS).map((id) => <button key={id} type="button" className={build.id === id ? 'is-selected' : ''} aria-pressed={build.id === id} onClick={() => chooseBlueprint(id)}>{text[id]} <small>★ {number(games[GAME_ID]?.bestStars?.[id] ?? 0)}</small></button>)}
            </div>
            <h2>{text.tools}</h2>
            <div className="forge-options forge-tools">
              {TOOLS.map((id) => <button key={id} type="button" className={tool === id ? 'is-selected' : ''} aria-pressed={tool === id} onClick={() => setTool(id)}><span aria-hidden="true">{ICONS[id]}</span> {text[id]}</button>)}
            </div>
            <p className="forge-hint">{text.editHint}</p>
          </>}
          <div className="forge-grid" role="group" aria-label={text.grid}>
            {Array.from({ length: SIZE * SIZE }, (_, index) => {
              const x = index % SIZE
              const z = Math.floor(index / SIZE)
              const key = keyOf(x, z)
              const tile = build.grid[key] ?? 'empty'
              const robot = round ? round.x === x && round.z === z : build.start.x === x && build.start.z === z
              const collected = round?.collected.includes(key)
              return <button key={key} type="button" className={`forge-cell is-${tile}${collected ? ' is-collected' : ''}${robot ? ' has-robot' : ''}`} onClick={() => { if (!round) edit(x, z) }} aria-disabled={Boolean(round)} aria-label={text.position(number(x), number(z), text[tile], robot)}>
                <span aria-hidden="true">{robot ? `🤖${ARROWS[round?.direction ?? 0]}` : collected ? '✓' : ICONS[tile]}</span>
              </button>
            })}
          </div>
          <p className="forge-hint">{text.rules}</p>
          <div className="forge-feedback" role="status" aria-live="polite">
            {message && <p>{text[message]}</p>}
            {round && <><p>{text.cores(number(round.collected.length), number(round.cores))} · {text.facing(text[DIRECTIONS[round.direction]])}</p><p>{text[round.message]}</p></>}
            {round?.status === 'complete' && <p className="forge-reward" aria-label={`${text.stars}: ${number(STARS)}, ${text.xp}: ${number(XP)}`}>★★★ · +{number(XP)} XP</p>}
          </div>
          {!round ? <div className="forge-actions">
            <button type="button" className="forge-primary" onClick={play}>{text.test} ▶</button>
            <button type="button" onClick={() => { setBuild(clearBuild()); setMessage('') }}>{text.clear}</button>
          </div> : <>
            {round.status === 'playing' && <div className="forge-actions forge-commands">
              {['forward', 'left', 'right', 'jump'].map((action) => <button key={action} type="button" onClick={() => runCommand(action)}>{text[action === 'jump' ? 'jumpAction' : action]}</button>)}
            </div>}
            <div className="forge-actions">
              {round.status === 'fallen' && <button className="forge-primary" type="button" onClick={play}>{text.retry}</button>}
              <button type="button" onClick={editAgain}>{text.edit}</button>
              {round.status === 'complete' && <button type="button" onClick={nextBlueprint}>{text.another}</button>}
            </div>
          </>}
          <Link className="forge-back" to="/?mode=build-create">{text.back}</Link>
        </section>
      </div>
    </div>
  )
}
