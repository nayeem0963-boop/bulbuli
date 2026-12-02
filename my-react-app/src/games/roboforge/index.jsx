import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MochiArt } from '../../avatars/BirdArt.jsx'
import { GameFullscreenButton } from '../../arcade/GameFullscreen.jsx'
import { useMuted } from '../../arcade/preferences.js'
import { useMochiSpeech } from '../../arcade/useMochiSpeech.js'
import { useGameProgress } from '../../hooks/useGameProgress.js'
import { useLatest } from '../../shared/hooks/useLatest.js'
import { formatDigits } from '../../utils/mathHeroText.js'
import {
  BLUEPRINTS, COMMANDS, MAX_BLOCKS, SIZE, TOOLS, addBlock, blueprint, changeRepeat, clearBuild, command, editBuild, flatten, keyOf, parMoves,
  SAVED_LIMIT, hintAction, programSize, removeBlock, rewardXp, startTest, starsFor,
} from './engine.js'
import { loadSavedBuilds, storeSavedBuilds } from './savedBuilds.js'
import { createSound, soundFor } from './sound.js'
import { TEXT } from './text.js'
import './roboforge.css'

const Scene = lazy(() => import('./Scene.jsx'))
const GAME_ID = 'roboforge-3d'
const ICONS = { cube: '▰', ramp: '◢', bridge: '▬', bounce: '✦', core: '◆', start: '🤖', erase: '×', empty: '·' }
const ACTION_ICONS = { forward: '↑', left: '↶', right: '↷', jump: '⤴' }
const ARROWS = ['↑', '→', '↓', '←']
const DIRECTIONS = ['north', 'east', 'south', 'west']
const STEP_MS = 700
const SPEAKS = ['intro', 'start', 'fallen', 'needsRamp', 'collected', 'done', 'ended', 'blocked', 'hint']
const KEY_ACTIONS = { arrowup: 'forward', w: 'forward', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', ' ': 'jump' }
const label = (text, action) => text[action === 'jump' ? 'jumpAction' : action]

// true while the app is in its dark theme (the shell element carries data-theme)
function useDarkTheme() {
  const read = () => globalThis.document?.querySelector('.app-shell')?.getAttribute('data-theme') === 'dark'
  const [dark, setDark] = useState(read)
  useEffect(() => {
    const shell = document.querySelector('.app-shell')
    if (!shell) return undefined
    const update = () => setDark(read())
    update()
    const watcher = new MutationObserver(update)
    watcher.observe(shell, { attributes: true, attributeFilter: ['data-theme'] })
    return () => watcher.disconnect()
  }, [])
  return dark
}

class PreviewBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { console.error('RoboForge 3D preview failed.', error) }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function ProgramEditor({ program, target, setTarget, nextId, disabled, onAdd, onRemove, onRepeat, text, number }) {
  const size = programSize(program)
  const block = (item) => (
    <li key={item.id} className={`forge-block${nextId === item.id ? ' is-next' : ''}`} aria-current={nextId === item.id ? 'step' : undefined}>
      <span aria-hidden="true">{ACTION_ICONS[item.type]}</span> {label(text, item.type)}
      <button type="button" className="forge-block-x" disabled={disabled} aria-label={`${text.removeBlock}: ${label(text, item.type)}`} onClick={() => onRemove(item.id)}>×</button>
    </li>
  )
  return (
    <div className="forge-program">
      <h2>{text.programTitle} <small>{text.blocks(number(size), number(MAX_BLOCKS))}</small></h2>
      {program.length === 0 && <p className="forge-hint">{text.programEmpty}</p>}
      <ol className="forge-blocks" aria-label={text.programTitle}>
        {program.map((item) => item.type === 'repeat' ? (
          <li key={item.id} className={`forge-block forge-repeat${target === item.id ? ' is-target' : ''}`}>
            <div className="forge-repeat-head">
              <strong>↻ {text.repeatTimes(number(item.times))}</strong>
              <button type="button" disabled={disabled} aria-label={text.fewerTimes} onClick={() => onRepeat(item.id, -1)}>−</button>
              <button type="button" disabled={disabled} aria-label={text.moreTimes} onClick={() => onRepeat(item.id, 1)}>+</button>
              <button type="button" className="forge-block-x" disabled={disabled} aria-label={`${text.removeBlock}: ${text.repeat}`} onClick={() => onRemove(item.id)}>×</button>
            </div>
            <ol className="forge-blocks forge-blocks-inner" aria-label={text.repeat}>{item.body.map(block)}</ol>
            <button type="button" className="forge-target" aria-pressed={target === item.id} disabled={disabled} onClick={() => setTarget(item.id)}>＋ {text.insideRepeat}</button>
          </li>
        ) : block(item))}
      </ol>
      <p className="forge-hint">{text.addInto} <strong>{target === 'main' ? text.mainList : text.insideRepeat}</strong>
        {target !== 'main' && <> · <button type="button" className="forge-link" disabled={disabled} onClick={() => setTarget('main')}>{text.mainList}</button></>}
      </p>
      <div className="forge-options forge-add" role="group" aria-label={text.addBlocks}>
        {COMMANDS.map((action) => <button key={action} type="button" disabled={disabled} onClick={() => onAdd(action)}><span aria-hidden="true">{ACTION_ICONS[action]}</span> {label(text, action)}</button>)}
        <button type="button" disabled={disabled || target !== 'main'} onClick={() => onAdd('repeat')}>↻ {text.repeat}</button>
      </div>
    </div>
  )
}

export default function RoboForge3D({ playerId, language }) {
  const text = TEXT[language] ?? TEXT.en
  const { games, saveGameResult, storageError } = useGameProgress(playerId)
  const voice = useMochiSpeech(language)
  const dark = useDarkTheme()
  const { muted } = useMuted()
  const [sound] = useState(createSound)
  const [saved, setSaved] = useState(() => loadSavedBuilds(playerId))
  const [savedOwner, setSavedOwner] = useState(playerId)
  if (savedOwner !== playerId) { setSavedOwner(playerId); setSaved(loadSavedBuilds(playerId)) } // another player signed in
  const [history, setHistory] = useState({ past: [], future: [] })
  const [hint, setHint] = useState(null) // { build, moves, action }: asked for at this point of this build
  const beep = (name) => { if (!muted) sound.play(name) }
  const [build, setBuild] = useState(() => blueprint('step'))
  const [tool, setTool] = useState('cube')
  const [mode, setMode] = useState('step')
  const [round, setRound] = useState(null)
  const [message, setMessage] = useState('')
  const [lost, setLost] = useState(false)
  const [program, setProgram] = useState([])
  const [target, setTarget] = useState('main')
  const [pc, setPc] = useState(0)
  const [running, setRunning] = useState(false)
  const [note, setNote] = useState('') // '' | 'ended' | 'blocked'
  const [result, setResult] = useState(null) // { starter, moves, stars, xp } once every core is collected
  const roundRef = useRef(null)
  const pcRef = useRef(0)
  const onLost = useCallback(() => setLost(true), [])
  const number = (value) => formatDigits(String(value), language)
  const fallback = <div className="forge-preview-fallback" role="status">{text.fallback}</div>
  const starter = Boolean(BLUEPRINTS[build.id])
  const par = useMemo(() => (BLUEPRINTS[build.id] ? parMoves(blueprint(build.id)) : null), [build.id])
  const flat = useMemo(() => flatten(program), [program])
  const effectiveTarget = program.some((item) => item.id === target && item.type === 'repeat') ? target : 'main'

  const resetRun = () => {
    setHint(null)
    roundRef.current = null
    pcRef.current = 0
    setRunning(false)
    setRound(null)
    setPc(0)
    setNote('')
    setResult(null)
  }
  const commitBuild = (next) => {
    setHistory((h) => ({ past: [...h.past.slice(-29), build], future: [] }))
    setBuild(next)
  }
  const undo = () => {
    if (round || !history.past.length) return
    setHistory({ past: history.past.slice(0, -1), future: [build, ...history.future] })
    setBuild(history.past[history.past.length - 1])
    setMessage('')
  }
  const redo = () => {
    if (round || !history.future.length) return
    setHistory({ past: [...history.past, build], future: history.future.slice(1) })
    setBuild(history.future[0])
    setMessage('')
  }
  const chooseBlueprint = (id) => { commitBuild(blueprint(id)); resetRun(); setMessage('') }
  const chooseMode = (next) => { setMode(next); resetRun(); setMessage('') }
  const edit = (x, z) => {
    const outcome = editBuild(build, tool, x, z)
    if (outcome.build !== build) commitBuild(outcome.build)
    setMessage(outcome.error ?? '')
  }
  const startRound = () => {
    sound.unlock()
    setHint(null)
    const next = startTest(build)
    if (!next) { setMessage('noCores'); return null }
    roundRef.current = next
    pcRef.current = 0
    setRound(next)
    setPc(0)
    setNote('')
    setResult(null)
    setMessage('')
    return next
  }
  const finish = (done) => {
    const moves = mode === 'program' ? programSize(program) : done.moves
    const stars = starter && par ? starsFor(moves, par) : 0
    const previous = games[GAME_ID]?.bestStars?.[build.id] ?? 0
    const xp = starter ? rewardXp(previous, stars) : 0
    setResult({ starter, moves, stars, xp })
    setRunning(false)
    if (starter) {
      saveGameResult(GAME_ID, (saved) => ({
        ...saved,
        plays: (saved.plays ?? 0) + 1,
        bestStars: { ...saved.bestStars, [build.id]: Math.max(saved.bestStars?.[build.id] ?? 0, stars) },
      }), xp)
    }
  }
  const runCommand = (action) => {
    const current = roundRef.current
    if (!current || current.status !== 'playing') return
    const next = command(build, current, action)
    roundRef.current = next
    setRound(next)
    beep(soundFor(action, next))
    if (next.status === 'complete') finish(next)
  }
  const stepProgram = () => {
    const current = roundRef.current
    if (!current || current.status !== 'playing') { setRunning(false); return }
    const index = pcRef.current
    if (index >= flat.length) { setRunning(false); setNote('ended'); return }
    const next = command(build, current, flat[index].action)
    beep(soundFor(flat[index].action, next))
    roundRef.current = next
    pcRef.current = index + 1
    setRound(next)
    setPc(index + 1)
    if (next.status === 'complete') finish(next)
    else if (next.status === 'fallen') setRunning(false)
    else if (next.message === 'needsRamp') { setRunning(false); setNote('blocked') }
    else if (index + 1 >= flat.length && next.status === 'playing') { setRunning(false); setNote('ended') }
  }
  const stepRef = useLatest(stepProgram)
  useEffect(() => {
    if (!running) return undefined
    const timer = setInterval(() => stepRef.current(), STEP_MS)
    return () => clearInterval(timer)
  }, [running, stepRef])

  const freshRound = () => {
    const current = roundRef.current
    return current && current.status === 'playing' && pcRef.current < flat.length && !note ? current : startRound()
  }
  const run = () => { sound.unlock(); if (flat.length && freshRound()) setRunning(true) }
  const stepOnce = () => { if (flat.length && freshRound()) { setRunning(false); stepProgram() } }
  const editProgram = (change) => { if (round) resetRun(); setProgram(change) }
  const onAdd = (type) => {
    const next = addBlock(program, type, effectiveTarget)
    if (next === program) { setMessage('limitReached'); return }
    setMessage('')
    editProgram(next)
    if (type === 'repeat') setTarget(next[next.length - 1].id)
  }
  const saveCurrent = () => {
    if (saved.length >= SAVED_LIMIT) { setMessage('savedFull'); return }
    const used = new Set(saved.map((item) => item.name))
    let number = saved.length + 1
    while (used.has(`${text.myBuild} ${number}`)) number += 1
    const list = [...saved, { id: `b${Date.now()}`, name: `${text.myBuild} ${number}`, build: { ...build, id: 'custom' } }]
    setSaved(list)
    setMessage(storeSavedBuilds(playerId, list) ? 'savedOk' : 'savedFail')
  }
  const openSaved = (item) => { commitBuild({ ...item.build, id: 'custom' }); resetRun(); setMessage('') }
  const deleteSaved = (id) => {
    const list = saved.filter((item) => item.id !== id)
    setSaved(list)
    storeSavedBuilds(playerId, list)
    setMessage('')
  }
  const giveHint = () => {
    const state = roundRef.current ?? startTest(build)
    if (!state) { setMessage('noCores'); return }
    setHint({ build, moves: state.moves, action: hintAction(build, state) })
  }
  const stepKeysOn = useLatest(mode === 'step' && round?.status === 'playing')
  const commandRef = useLatest(runCommand)
  const undoRef = useLatest(undo)
  const redoRef = useLatest(redo)
  useEffect(() => {
    const onKey = (event) => {
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.altKey) return
      const key = event.key.toLowerCase()
      if (event.ctrlKey || event.metaKey) {
        if (key === 'z' || key === 'y') { event.preventDefault(); (key === 'y' || event.shiftKey ? redoRef : undoRef).current() }
        return
      }
      const action = KEY_ACTIONS[key]
      if (!action || !stepKeysOn.current || (key === ' ' && tag === 'BUTTON')) return
      event.preventDefault()
      commandRef.current(action)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [commandRef, redoRef, stepKeysOn, undoRef])
  const nextBlueprint = () => {
    const ids = Object.keys(BLUEPRINTS)
    chooseBlueprint(ids[(ids.indexOf(build.id) + 1) % ids.length])
  }

  // what Mochi says
  const coach = (() => {
    if (result) return { kind: 'done', key: `done|${result.moves}|${result.stars}`, text: result.starter ? text.coachDone(result.stars, result.moves) : text.coachDonePractice }
    if (hint && hint.build === build && hint.moves === (round?.moves ?? 0) && !note) {
      return { kind: 'hint', key: `hint|${hint.moves}|${hint.action}`, text: hint.action ? text.hintSays(label(text, hint.action)) : text.hintStuck }
    }
    if (note === 'blocked') return { kind: 'blocked', key: `blocked|${pc}`, text: text.programBlocked }
    if (note === 'ended') return { kind: 'ended', key: `ended|${pc}|${round?.collected.length}`, text: text.programEnded(round?.collected.length ?? 0, round?.cores ?? 0) }
    if (!round) return { kind: 'intro', key: `intro|${mode}|${build.id}`, text: mode === 'program' ? text.coachProgram : text.coachBuild }
    if (['fallen', 'needsRamp', 'collected'].includes(round.message)) return { kind: round.message, key: `${round.message}|${round.moves}`, text: text[round.message] }
    if (round.moves === 0) return { kind: 'start', key: `start|${mode}`, text: mode === 'program' ? text.coachProgramStart : text.coachStart }
    return { kind: 'move', key: `move|${round.moves}`, text: text[round.message] }
  })()
  const coachText = number(coach.text)
  const say = voice.say
  const spoken = useRef('')
  const spokenIntro = useRef('')
  useEffect(() => {
    if (!SPEAKS.includes(coach.kind)) return
    // the "how to build" line is read once per mode and blueprint, not every time she comes back to editing
    const seen = coach.kind === 'intro' ? spokenIntro : spoken
    if (seen.current === coach.key) return
    seen.current = coach.key
    say(coachText)
  }, [coach.kind, coach.key, coachText, say])

  const playing = Boolean(round)
  const nextId = running || (playing && round.status === 'playing') ? flat[pc]?.id : undefined
  const finished = round && round.status !== 'playing'
  return (
    <div className={`forge${playing ? ' is-playing' : ''}`} lang={language}>
      <header className="forge-header game-fs-header">
        <div><p className="forge-eyebrow">{text.intro}</p><h1>{text.title}</h1><p>{text.description}</p></div>
        <GameFullscreenButton />
      </header>
      {storageError && <p className="forge-error" role="alert">{storageError}</p>}
      <div className="forge-layout">
        <section className="forge-panel forge-stage" aria-label={text.view}>
          <h2>{text.view}</h2>
          <div className="forge-preview">
            {lost ? fallback : <PreviewBoundary fallback={<div className="forge-preview-fallback" role="status">{text.previewError}</div>}>
              <Suspense fallback={<div className="forge-preview-fallback">{text.loading}</div>}>
                <Scene build={build} round={round} dark={dark} onLost={onLost} fallback={fallback} />
              </Suspense>
            </PreviewBoundary>}
          </div>
          <div className="forge-coach" aria-label={text.coach}>
            <MochiArt className="forge-coach-mochi" animated speaking={voice.speaking} />
            <div className="forge-coach-bubble">
              <p aria-live="polite">{coachText}</p>
              <div className="forge-coach-actions">
                <button type="button" onClick={() => (voice.speaking ? voice.stop() : voice.listen(coachText))}>{voice.speaking ? text.stopListening : text.listen}</button>
                <button type="button" aria-pressed={voice.auto} onClick={voice.toggleAuto} title={voice.auto ? text.spokenOn : text.spokenOff} aria-label={voice.auto ? text.spokenOn : text.spokenOff}>{voice.auto ? '🗣️' : '🤐'}</button>
              </div>
              {voice.noVoice && <small>{text.noVoice}</small>}
            </div>
          </div>
          <div className="forge-learn"><strong>{text.learn}</strong> {text.takeaway}</div>
        </section>
        <section className="forge-panel" aria-label={text.grid}>
          <div className="forge-modes" role="group" aria-label={text.modeLabel}>
            {['step', 'program'].map((id) => <button key={id} type="button" aria-pressed={mode === id} className={mode === id ? 'is-selected' : ''} onClick={() => chooseMode(id)}>{id === 'step' ? text.modeStep : text.modeProgram}</button>)}
          </div>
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
            <div className="forge-actions forge-history">
              <button type="button" disabled={!history.past.length} onClick={undo}>{text.undo}</button>
              <button type="button" disabled={!history.future.length} onClick={redo}>{text.redo}</button>
            </div>
            <h2>{text.savedTitle}</h2>
            <div className="forge-saved">
              {saved.length === 0 && <p className="forge-hint">{text.savedNone}</p>}
              {saved.map((item) => (
                <div key={item.id} className="forge-saved-item">
                  <button type="button" onClick={() => openSaved(item)}>{text.loadBuild}: {item.name}</button>
                  <button type="button" className="forge-block-x" aria-label={text.deleteBuild(item.name)} onClick={() => deleteSaved(item.id)}>×</button>
                </div>
              ))}
              <button type="button" onClick={saveCurrent}>＋ {text.saveBuild}</button>
            </div>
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
          {starter && <p className="forge-hint forge-goal">🎯 {text.goals[build.id]}</p>}
          {starter && par && <p className="forge-hint">{number(text.starGoal(par))}</p>}
          {!starter && <p className="forge-hint">{text.practice}</p>}
          <div className="forge-feedback" role="status" aria-live="polite">
            {message && <p>{text[message]}</p>}
            {round && <><p>{text.cores(number(round.collected.length), number(round.cores))} · {text.facing(text[DIRECTIONS[round.direction]])}</p><p>{text[round.message]}</p></>}
            {note === 'ended' && <p>{text.programEnded(number(round?.collected.length ?? 0), number(round?.cores ?? 0))}</p>}
            {note === 'blocked' && <p>{text.programBlocked}</p>}
            {result && <>
              {result.starter && par ? <p>{number(mode === 'program' ? text.resultBlocks(result.moves, par) : text.resultMoves(result.moves, par))}</p> : null}
              {result.starter && <p className="forge-reward" aria-label={`${text.stars}: ${number(result.stars)}, ${text.xp}: ${number(result.xp)}`}>{'★'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)}{result.xp > 0 ? ` · +${number(result.xp)} XP` : ''}</p>}
              {result.starter && result.xp === 0 && <p className="forge-hint">{text.replayXp}</p>}
            </>}
          </div>
          {mode === 'program' && <ProgramEditor program={program} target={effectiveTarget} setTarget={setTarget} nextId={nextId} disabled={running} onAdd={onAdd}
            onRemove={(id) => editProgram(removeBlock(program, id))} onRepeat={(id, delta) => editProgram(changeRepeat(program, id, delta))} text={text} number={number} />}
          {mode === 'step' ? (!round ? <div className="forge-actions">
            <button type="button" className="forge-primary" onClick={startRound}>{text.test} ▶</button>
            <button type="button" onClick={() => { commitBuild(clearBuild()); setMessage('') }}>{text.clear}</button>
          </div> : <>
            {round.status === 'playing' && <div className="forge-actions forge-commands">
              {COMMANDS.map((action) => <button key={action} type="button" onClick={() => runCommand(action)}>{label(text, action)}</button>)}
              <button type="button" onClick={giveHint}>{text.hint}</button>
              <p className="forge-hint">{text.keyHint}</p>
            </div>}
            <div className="forge-actions">
              {round.status === 'fallen' && <button className="forge-primary" type="button" onClick={startRound}>{text.retry}</button>}
              <button type="button" onClick={resetRun}>{text.edit}</button>
              {round.status === 'complete' && <button type="button" onClick={nextBlueprint}>{text.another}</button>}
            </div>
          </>) : <div className="forge-actions">
            {!running && !finished && <button type="button" className="forge-primary" disabled={!flat.length} onClick={run}>{text.run}</button>}
            {running && <button type="button" className="forge-primary" onClick={() => setRunning(false)}>{text.pause}</button>}
            {!running && !finished && <button type="button" disabled={!flat.length} onClick={stepOnce}>{text.stepOne}</button>}
            {!running && !finished && <button type="button" onClick={giveHint}>{text.hint}</button>}
            {round && <button type="button" onClick={startRound}>{text.restart}</button>}
            {round && <button type="button" onClick={resetRun}>{text.edit}</button>}
            {!round && <button type="button" onClick={() => { commitBuild(clearBuild()); setMessage('') }}>{text.clear}</button>}
            {round?.status === 'complete' && <button type="button" onClick={nextBlueprint}>{text.another}</button>}
          </div>}
          <Link className="forge-back" to="/?mode=build-create">{text.back}</Link>
        </section>
      </div>
    </div>
  )
}
