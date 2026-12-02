import { useEffect, useMemo, useState } from 'react'
import { GameFullscreenButton } from '../../arcade/GameFullscreen.jsx'
import { MochiArt } from '../../avatars/BirdArt.jsx'
import { useGameProgress } from '../../hooks/useGameProgress.js'
import { useScoreSync } from '../../hooks/useScoreSync.js'
import { playSound } from '../../utils/sound.js'
import { SHAPES, factsLine } from './shapes.js'
import { COPY } from './text.js'
import { useShapeVoice } from './useShapeVoice.js'
import './shape-explorer.css'

// Reuse Shape Hunt's existing save/XP key so player records and badge progress carry forward.
const GAME_ID = 'shape-hunt'

function ShapeDrawing({ shape, rotation = 0, symmetry = false, corners = false, onPointerDown, draggable = false }) {
  const common = { fill: shape.color, stroke: '#172336', strokeWidth: 5, strokeLinejoin: 'round' }
  return (
    <svg className="se-drawing" viewBox="0 0 120 100" aria-hidden="true" style={{ transform: `rotate(${rotation}deg)` }} draggable={draggable} onPointerDown={onPointerDown}>
      {shape.id === 'circle' && <circle cx="60" cy="50" r="34" {...common} />}
      {shape.id === 'triangle' && <path d="M60 13 104 86H16Z" {...common} />}
      {shape.id === 'square' && <rect x="25" y="15" width="70" height="70" rx="4" {...common} />}
      {shape.id === 'rectangle' && <rect x="13" y="25" width="94" height="50" rx="4" {...common} />}
      {shape.id === 'pentagon' && <path d="m60 12 43 32-16 48H33L17 44Z" {...common} />}
      {symmetry && <path className="se-symmetry-line" d="M60 6v88" stroke="#fff" strokeWidth="3" strokeDasharray="5 5" />}
      {corners && shape.points.map(([x, y], index) => (
        <g key={index} className="se-corner" style={{ '--n': index }}>
          <circle cx={x} cy={y} r="8" fill="#fff" stroke="#172336" strokeWidth="3" />
          <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#172336">{index + 1}</text>
        </g>
      ))}
    </svg>
  )
}

/** Mochi with a speech bubble: the instruction for this part of the game, and a Listen button. */
function Guide({ text, line, voice }) {
  return (
    <div className="se-guide">
      <MochiArt className="se-guide-mochi" animated speaking={voice.speaking} />
      <div className="se-guide-bubble">
        <p>{line}</p>
        <button type="button" className="se-listen" aria-pressed={voice.speaking} onClick={() => (voice.speaking ? voice.stop() : voice.listen(line))}>
          <span aria-hidden="true">{voice.speaking ? '■' : '🔊'}</span> {voice.speaking ? text.stop : text.listen}
        </button>
        {voice.noVoice && <small role="status">{text.noVoice}</small>}
      </div>
    </div>
  )
}

export default function ShapeExplorer({ playerId, language = 'en' }) {
  const text = COPY[language] ?? COPY.en
  const voiceLanguage = language === 'bn' ? 'bn' : 'en'
  const voice = useShapeVoice(voiceLanguage)
  const { games, saveGameResult, storageError } = useGameProgress(playerId)
  const { addPoints, flush } = useScoreSync({ userId: playerId })
  const record = games[GAME_ID] ?? {}
  const [tab, setTab] = useState('discover')
  const [selected, setSelected] = useState(SHAPES[1])
  const [rotation, setRotation] = useState(0)
  const [symmetry, setSymmetry] = useState(false)
  const [corners, setCorners] = useState(false)
  const [placed, setPlaced] = useState({})
  const [score, setScore] = useState(0)
  const [challengeDone, setChallengeDone] = useState(false)
  const [notice, setNotice] = useState('')
  const [flash, setFlash] = useState(null) // { kind: 'ok' | 'no', shape, bin } for a moment after a sort attempt
  const [picked, setPicked] = useState(null) // { id, ok } for a moment after a challenge answer
  const completed = Object.keys(placed).length === SHAPES.length
  const labels = useMemo(() => Object.fromEntries(SHAPES.map((shape) => [shape.id, shape[language] ?? shape.en])), [language])
  const guides = { discover: text.discoverGuide, sort: text.sortGuide, challenge: text.challengeGuide }

  useEffect(() => {
    if (!flash) return undefined
    const timer = setTimeout(() => setFlash(null), 800)
    return () => clearTimeout(timer)
  }, [flash])
  useEffect(() => {
    if (!picked) return undefined
    const timer = setTimeout(() => setPicked(null), 900)
    return () => clearTimeout(timer)
  }, [picked])

  const markComplete = (points) => {
    const nextScore = score + points
    setScore(nextScore)
    addPoints(points)
    if (!challengeDone) {
      const xp = Math.max(5, Math.round(nextScore / 2))
      saveGameResult(GAME_ID, (previous) => ({ ...previous, plays: (previous.plays ?? 0) + 1, bestScore: Math.max(previous.bestScore ?? 0, nextScore) }), xp)
      setChallengeDone(true)
      flush()
    }
  }
  const announce = (message) => { setNotice(message); voice.say(message) }
  const acceptBin = (shape, bin) => {
    if (placed[shape.id]) return
    const right = shape.sides === bin.sides
    if (right) {
      playSound('correct')
      setPlaced((previous) => ({ ...previous, [shape.id]: true }))
      setFlash({ kind: 'ok', shape: shape.id, bin: bin.sides })
      announce(text.placedRight(shape, bin.label))
      markComplete(2)
    } else {
      playSound('wrong')
      setFlash({ kind: 'no', shape: shape.id, bin: bin.sides })
      announce(text.placedWrong(shape))
    }
  }
  const answerChallenge = (shape) => {
    if (shape.vertices === 3) {
      setPicked({ id: shape.id, ok: true })
      announce(text.challengeRight(shape))
      markComplete(5)
    } else {
      setPicked({ id: shape.id, ok: false })
      announce(text.challengeWrong(shape))
      playSound('wrong')
    }
  }
  const newChallenge = () => { setPlaced({}); setScore(0); setChallengeDone(false); setNotice(''); setTab('sort'); voice.say(text.sortGuide) }
  const goTo = (id) => { setTab(id); setNotice(''); voice.say(guides[id]) }
  const choose = (shape) => { setSelected(shape); setRotation(0); setCorners(false); voice.say(factsLine(shape, voiceLanguage)) }
  const bins = [{ sides: 0, label: text.circleBin }, { sides: 3, label: text.triangles }, { sides: 4, label: text.fourSides }, { sides: 5, label: text.fiveSides }]

  return (
    <main className="se game-fs-shape-explorer" lang={language}>
      <header className="se-header game-fs-header">
        <div><h1>{text.title}</h1><p>{text.intro}</p></div>
        <div className="se-header-tools">
          <button type="button" className="se-audio" aria-pressed={voice.auto} onClick={voice.toggleAuto}>
            <span aria-hidden="true">{voice.auto ? '🔊' : '🔇'}</span> {voice.auto ? text.audioOn : text.audioOff}
          </button>
          <GameFullscreenButton />
        </div>
      </header>
      {storageError && <p role="alert">{text.storage}</p>}
      <nav className="se-tabs" aria-label={text.title}>
        {[['discover', text.discover], ['sort', text.sort], ['challenge', text.challenge]].map(([id, label]) => (
          <button type="button" key={id} aria-pressed={tab === id} onClick={() => goTo(id)}>{label}</button>
        ))}
      </nav>
      {tab === 'discover' && (
        <section className="se-panel" aria-labelledby="se-discover-heading">
          <Guide text={text} line={guides.discover} voice={voice} />
          <div className="se-shape-list" aria-label={text.choose}>
            {SHAPES.map((shape) => (
              <button type="button" key={shape.id} aria-pressed={selected.id === shape.id} onClick={() => choose(shape)}>
                <ShapeDrawing shape={shape} />{labels[shape.id]}
              </button>
            ))}
          </div>
          <div className="se-inspect">
            <ShapeDrawing key={selected.id} shape={selected} rotation={rotation} symmetry={symmetry} corners={corners} />
            <h2 id="se-discover-heading">{labels[selected.id]}</h2>
            <ul className="se-facts" key={`facts-${selected.id}`}>
              <li style={{ '--n': 0 }}>{text.sides}: <strong>{selected.sides || '∞'}</strong></li>
              <li style={{ '--n': 1 }}>{text.edges}: <strong>{selected.edges}</strong></li>
              <li style={{ '--n': 2 }}>{text.vertices}: <strong>{selected.vertices}</strong></li>
              <li style={{ '--n': 3 }}>{text.angles}: <strong>{selected.angles[language] ?? selected.angles.en}</strong></li>
              <li style={{ '--n': 4 }}>{text.faces}: <strong>1</strong></li>
            </ul>
            <div className="se-actions">
              <button type="button" onClick={() => setRotation((value) => (value + 45) % 360)}>↻ {text.rotate}</button>
              <button type="button" aria-pressed={symmetry} onClick={() => setSymmetry((value) => !value)}>{symmetry ? text.hideSymmetry : text.symmetry}</button>
              {selected.points.length > 0 && (
                <button type="button" aria-pressed={corners} onClick={() => setCorners((value) => !value)}>{corners ? text.hideCorners : text.showCorners}</button>
              )}
            </div>
            {symmetry && <p className="se-note">{text.symmetryLine}</p>}
          </div>
        </section>
      )}
      {tab === 'sort' && (
        <section className="se-panel se-sort" aria-labelledby="se-sort-heading">
          <Guide text={text} line={guides.sort} voice={voice} />
          <div className="se-sort-instructions"><h2 id="se-sort-heading">{text.sortPrompt}</h2><p>{text.score(score)}</p></div>
          <div className="se-sort-shapes">
            {SHAPES.map((shape) => (
              <button
                type="button"
                key={shape.id}
                className={`${placed[shape.id] ? 'is-placed' : ''} ${flash?.kind === 'no' && flash.shape === shape.id ? 'is-shake' : ''}`}
                draggable={!placed[shape.id]}
                disabled={placed[shape.id]}
                onDragStart={(event) => event.dataTransfer.setData('text/plain', shape.id)}
                onClick={() => { setSelected(shape); setNotice(`${labels[shape.id]} — ${text.vertices}: ${shape.vertices}`); voice.say(factsLine(shape, voiceLanguage)) }}
                aria-label={`${labels[shape.id]}${placed[shape.id] ? ' ✓' : ''}`}
              >
                <ShapeDrawing shape={shape} />{labels[shape.id]}
              </button>
            ))}
          </div>
          <div className="se-bins">
            {bins.map((bin) => (
              <button
                type="button"
                key={bin.sides}
                className={`se-bin ${flash?.bin === bin.sides ? (flash.kind === 'ok' ? 'is-ok' : 'is-no') : ''}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => { event.preventDefault(); const shape = SHAPES.find((item) => item.id === event.dataTransfer.getData('text/plain')); if (shape) acceptBin(shape, bin) }}
                onClick={() => acceptBin(selected, bin)}
              >
                <strong>{bin.label}</strong>
                <span>{SHAPES.filter((shape) => shape.sides === bin.sides && placed[shape.id]).map((shape) => labels[shape.id]).join(' · ')}</span>
              </button>
            ))}
          </div>
          {completed && <div className="se-finish"><p>{text.done}</p><button type="button" onClick={newChallenge}>{text.next}</button></div>}
        </section>
      )}
      {tab === 'challenge' && (
        <section className="se-panel se-challenge" aria-labelledby="se-challenge-heading">
          <Guide text={text} line={guides.challenge} voice={voice} />
          <h2 id="se-challenge-heading">{text.identify}</h2>
          <div>
            {SHAPES.map((shape) => (
              <button
                type="button"
                key={shape.id}
                className={picked?.id === shape.id ? (picked.ok ? 'is-right' : 'is-shake') : ''}
                onClick={() => answerChallenge(shape)}
              >
                <ShapeDrawing shape={shape} />{labels[shape.id]}
                {picked?.id === shape.id && picked.ok && <span className="se-burst" aria-hidden="true">✨</span>}
              </button>
            ))}
          </div>
        </section>
      )}
      <p className="se-notice" role="status" aria-live="polite">{notice}</p>
      <p className="se-best">{text.score(Math.max(record.bestScore ?? 0, score))}</p>
    </main>
  )
}
