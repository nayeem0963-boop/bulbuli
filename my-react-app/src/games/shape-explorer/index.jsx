import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { GameFullscreenButton } from '../../arcade/GameFullscreen.jsx'
import { MochiArt } from '../../avatars/BirdArt.jsx'
import { useGameProgress } from '../../hooks/useGameProgress.js'
import { useScoreSync } from '../../hooks/useScoreSync.js'
import { playSound } from '../../utils/sound.js'
import { newQuestions } from './challenge.js'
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
  const [sortPick, setSortPick] = useState(null) // the shape chosen by tapping, waiting for its group
  const [ghost, setGhost] = useState(null) // { id, x, y } while a shape is being dragged
  const [hoverBin, setHoverBin] = useState(null)
  const [score, setScore] = useState(0)
  const [challengeDone, setChallengeDone] = useState(false)
  const [questions, setQuestions] = useState(() => newQuestions())
  const [round, setRound] = useState(0)
  const [solved, setSolved] = useState(false)
  const [finished, setFinished] = useState(false)
  const [notice, setNotice] = useState('')
  const [flash, setFlash] = useState(null) // { kind: 'ok' | 'no', shape, bin } for a moment after a sort attempt
  const [picked, setPicked] = useState(null) // { id, ok } for a moment after a challenge answer
  const drag = useRef(null)
  const suppressClick = useRef(false)
  const completed = Object.keys(placed).length === SHAPES.length
  const labels = useMemo(() => Object.fromEntries(SHAPES.map((shape) => [shape.id, shape[language] ?? shape.en])), [language])
  const question = questions[round]
  const prompt = question.prompt[voiceLanguage]
  const guides = { discover: text.discoverGuide, sort: text.sortGuide, challenge: finished ? text.challengeDone : prompt }
  const bins = [{ sides: 0, label: text.circleBin }, { sides: 3, label: text.triangles }, { sides: 4, label: text.fourSides }, { sides: 5, label: text.fiveSides }]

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

  // ---- Sort: drag a shape (mouse, finger or pen) into its group, or tap a shape and then its group ----
  const acceptBin = (shape, bin) => {
    if (placed[shape.id]) return false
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
    return right
  }
  const binAt = (x, y) => {
    const element = document.elementFromPoint(x, y)?.closest('[data-bin]')
    return element ? bins.find((bin) => bin.sides === Number(element.dataset.bin)) : null
  }
  const startDrag = (event, shape) => {
    if (event.button > 0 || drag.current) return
    drag.current = { id: shape.id, pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }
  const moveDrag = (event) => {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    if (!current.moved && Math.hypot(event.clientX - current.x, event.clientY - current.y) > 8) current.moved = true
    if (current.moved) {
      setGhost({ id: current.id, x: event.clientX, y: event.clientY })
      setHoverBin(binAt(event.clientX, event.clientY)?.sides ?? null)
    }
  }
  const endDrag = (event, cancelled = false) => {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    drag.current = null
    setGhost(null)
    setHoverBin(null)
    if (!current.moved) return // a tap: the button's click picks the shape
    suppressClick.current = true
    const bin = cancelled ? null : binAt(event.clientX, event.clientY)
    const shape = SHAPES.find((item) => item.id === current.id)
    if (bin && shape && acceptBin(shape, bin)) setSortPick(null)
  }
  const pickShape = (shape) => {
    if (suppressClick.current) { suppressClick.current = false; return }
    setSortPick(shape.id)
    setSelected(shape)
    setNotice(`${labels[shape.id]} — ${text.vertices}: ${shape.vertices}`)
    voice.say(factsLine(shape, voiceLanguage))
  }
  const tapBin = (bin) => {
    const shape = SHAPES.find((item) => item.id === sortPick)
    if (!shape) { announce(text.pickFirst); return }
    if (acceptBin(shape, bin)) setSortPick(null)
  }
  const newChallenge = () => { setPlaced({}); setSortPick(null); setScore(0); setChallengeDone(false); setNotice(''); setTab('sort'); voice.say(text.sortGuide) }

  // ---- Challenge: six questions, one right answer each ----
  const answerChallenge = (choice) => {
    if (solved) return
    if (choice === question.answer) {
      setSolved(true)
      setPicked({ id: String(choice), ok: true })
      announce(text.challengeRight(question.explain[voiceLanguage]))
      markComplete(5)
    } else {
      setPicked({ id: String(choice), ok: false })
      announce(question.kind === 'shape' ? text.wrongShape(factsLine(SHAPES.find((shape) => shape.id === choice), voiceLanguage)) : text.wrongNumber)
      playSound('wrong')
    }
  }
  const nextQuestion = () => {
    setSolved(false)
    setNotice('')
    if (round + 1 >= questions.length) {
      setFinished(true)
      voice.say(text.challengeDone)
    } else {
      setRound(round + 1)
      voice.say(questions[round + 1].prompt[voiceLanguage])
    }
  }
  const playAgain = () => {
    const fresh = newQuestions()
    setQuestions(fresh)
    setRound(0)
    setSolved(false)
    setFinished(false)
    setNotice('')
    voice.say(fresh[0].prompt[voiceLanguage])
  }

  const goTo = (id) => { setTab(id); setNotice(''); voice.say(guides[id]) }
  const choose = (shape) => { setSelected(shape); setRotation(0); setCorners(false); voice.say(factsLine(shape, voiceLanguage)) }
  const trayShapes = SHAPES.filter((shape) => !placed[shape.id])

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
            {trayShapes.map((shape) => (
              <button
                type="button"
                key={shape.id}
                className={`${sortPick === shape.id ? 'is-picked' : ''} ${ghost?.id === shape.id ? 'is-dragging' : ''} ${flash?.kind === 'no' && flash.shape === shape.id ? 'is-shake' : ''}`}
                onPointerDown={(event) => startDrag(event, shape)}
                onPointerMove={moveDrag}
                onPointerUp={(event) => endDrag(event)}
                onPointerCancel={(event) => endDrag(event, true)}
                onClick={() => pickShape(shape)}
                aria-pressed={sortPick === shape.id}
              >
                <ShapeDrawing shape={shape} />{labels[shape.id]}
              </button>
            ))}
          </div>
          <div className="se-bins">
            {bins.map((bin) => {
              const inside = SHAPES.filter((shape) => shape.sides === bin.sides && placed[shape.id])
              return (
                <button
                  type="button"
                  key={bin.sides}
                  data-bin={bin.sides}
                  className={`se-bin ${hoverBin === bin.sides ? 'is-hover' : ''} ${flash?.bin === bin.sides ? (flash.kind === 'ok' ? 'is-ok' : 'is-no') : ''}`}
                  onClick={() => tapBin(bin)}
                  aria-label={`${bin.label}${inside.length ? `: ${inside.map((shape) => labels[shape.id]).join(', ')}` : ''}`}
                >
                  <strong>{bin.label}</strong>
                  <span className="se-bin-shapes">
                    {inside.map((shape) => <span className="se-bin-shape" key={shape.id}><ShapeDrawing shape={shape} /><em>{labels[shape.id]}</em></span>)}
                  </span>
                </button>
              )
            })}
          </div>
          {completed && <div className="se-finish"><p>{text.done}</p><button type="button" onClick={newChallenge}>{text.next}</button></div>}
          {ghost && createPortal(<div className="se-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true"><ShapeDrawing shape={SHAPES.find((shape) => shape.id === ghost.id)} /></div>, document.body)}
        </section>
      )}
      {tab === 'challenge' && (
        <section className="se-panel se-challenge" aria-labelledby="se-challenge-heading">
          <Guide text={text} line={guides.challenge} voice={voice} />
          {finished ? (
            <div className="se-finish">
              <h2 id="se-challenge-heading">{text.challengeDone}</h2>
              <p>{text.score(score)}</p>
              <button type="button" onClick={playAgain}>{text.playAgain}</button>
            </div>
          ) : (
            <>
              <p className="se-progress">
                {text.questionOf(round + 1, questions.length)}
                <span className="se-dots" aria-hidden="true">{questions.map((item, index) => <i key={item.id} className={index < round || (index === round && solved) ? 'is-done' : index === round ? 'is-now' : ''} />)}</span>
              </p>
              <h2 id="se-challenge-heading">{prompt}</h2>
              {question.kind === 'number' && <div className="se-subject"><ShapeDrawing key={question.subject} shape={SHAPES.find((shape) => shape.id === question.subject)} /></div>}
              <div className={question.kind === 'number' ? 'se-answers se-numbers' : 'se-answers'}>
                {question.choices.map((choice) => (
                  <button
                    type="button"
                    key={choice}
                    disabled={solved && choice !== question.answer}
                    className={picked?.id === String(choice) ? (picked.ok ? 'is-right' : 'is-shake') : ''}
                    onClick={() => answerChallenge(choice)}
                  >
                    {question.kind === 'shape'
                      ? <><ShapeDrawing shape={SHAPES.find((shape) => shape.id === choice)} />{labels[choice]}</>
                      : <span className="se-number">{language === 'bn' ? '০১২৩৪৫৬৭৮৯'[choice] : choice}</span>}
                    {picked?.id === String(choice) && picked.ok && <span className="se-burst" aria-hidden="true">✨</span>}
                  </button>
                ))}
              </div>
              {solved && <button type="button" className="se-next" onClick={nextQuestion}>{round + 1 >= questions.length ? text.finish : text.nextQuestion}</button>}
            </>
          )}
        </section>
      )}
      <p className="se-notice" role="status" aria-live="polite">{notice}</p>
      <p className="se-best">{text.score(Math.max(record.bestScore ?? 0, score))}</p>
    </main>
  )
}
