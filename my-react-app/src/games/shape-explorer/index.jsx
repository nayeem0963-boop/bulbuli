import { useMemo, useState } from 'react'
import { GameFullscreenButton } from '../../arcade/GameFullscreen.jsx'
import { useGameProgress } from '../../hooks/useGameProgress.js'
import { useScoreSync } from '../../hooks/useScoreSync.js'
import { playSound } from '../../utils/sound.js'
import './shape-explorer.css'

// Reuse Shape Hunt's existing save/XP key so player records and badge progress carry forward.
const GAME_ID = 'shape-hunt'
const SHAPES = [
  { id: 'circle', sides: 0, edges: 1, vertices: 0, angles: { en: 'No corners', bn: 'কোনো কোণ নেই' }, en: 'Circle', bn: 'বৃত্ত', color: '#ffc93c' },
  { id: 'triangle', sides: 3, edges: 3, vertices: 3, angles: { en: '3 angles', bn: '৩টি কোণ' }, en: 'Triangle', bn: 'ত্রিভুজ', color: '#ff8290' },
  { id: 'square', sides: 4, edges: 4, vertices: 4, angles: { en: '4 right angles', bn: '৪টি সমকোণ' }, en: 'Square', bn: 'বর্গক্ষেত্র', color: '#83d69b' },
  { id: 'rectangle', sides: 4, edges: 4, vertices: 4, angles: { en: '4 right angles', bn: '৪টি সমকোণ' }, en: 'Rectangle', bn: 'আয়তক্ষেত্র', color: '#8bd1ff' },
  { id: 'pentagon', sides: 5, edges: 5, vertices: 5, angles: { en: '5 angles', bn: '৫টি কোণ' }, en: 'Pentagon', bn: 'পঞ্চভুজ', color: '#c5a4ff' },
]
const COPY = {
  en: { title: 'Shape Explorer', intro: 'Meet flat shapes, turn them around and discover their parts.', discover: 'Explore', sort: 'Sort', challenge: 'Challenge', choose: 'Choose a shape to inspect', rotate: 'Turn shape', symmetry: 'Show symmetry', hideSymmetry: 'Hide symmetry', sides: 'Sides', edges: 'Edges', faces: 'Flat faces', vertices: 'Vertices', angles: 'Angles', symmetryLine: 'A line of symmetry', sortPrompt: 'Put each shape in the right group.', triangles: '3 sides', fourSides: '4 sides', fiveSides: '5 sides', circleBin: 'Curved', done: 'Great exploring!', next: 'New challenge', score: (n) => `Score ${n}`, storage: 'Your progress could not be saved on this device.', correct: 'That’s right!', tryAgain: 'Try another shape.', identify: 'Which shape has 3 vertices?', finish: 'Finish challenge' },
  bn: { title: 'শেপ এক্সপ্লোরার', intro: 'সমতল আকারের সঙ্গে পরিচিত হও, ঘোরাও আর তাদের অংশ আবিষ্কার করো।', discover: 'চেনো', sort: 'সাজাও', challenge: 'চ্যালেঞ্জ', choose: 'দেখতে একটি আকার বেছে নাও', rotate: 'আকার ঘোরাও', symmetry: 'প্রতিসাম্য দেখাও', hideSymmetry: 'প্রতিসাম্য লুকাও', sides: 'বাহু', edges: 'প্রান্ত', faces: 'সমতল তল', vertices: 'শীর্ষবিন্দু', angles: 'কোণ', symmetryLine: 'প্রতিসাম্যের রেখা', sortPrompt: 'প্রতিটি আকার সঠিক দলে রাখো।', triangles: '৩ বাহু', fourSides: '৪ বাহু', fiveSides: '৫ বাহু', circleBin: 'বক্র', done: 'চমৎকার আবিষ্কার!', next: 'নতুন চ্যালেঞ্জ', score: (n) => `স্কোর ${n}`, storage: 'এই ডিভাইসে অগ্রগতি সেভ করা যায়নি।', correct: 'ঠিক বলেছ!', tryAgain: 'আরেকটি আকার চেষ্টা করো।', identify: 'কোন আকারে ৩টি শীর্ষবিন্দু?', finish: 'চ্যালেঞ্জ শেষ করো' },
}

function ShapeDrawing({ shape, rotation = 0, symmetry = false, onPointerDown, draggable = false }) {
  const common = { fill: shape.color, stroke: '#172336', strokeWidth: 5, strokeLinejoin: 'round' }
  return (
    <svg className="se-drawing" viewBox="0 0 120 100" aria-hidden="true" style={{ transform: `rotate(${rotation}deg)` }} draggable={draggable} onPointerDown={onPointerDown}>
      {shape.id === 'circle' && <circle cx="60" cy="50" r="34" {...common} />}
      {shape.id === 'triangle' && <path d="M60 13 104 86H16Z" {...common} />}
      {shape.id === 'square' && <rect x="25" y="15" width="70" height="70" rx="4" {...common} />}
      {shape.id === 'rectangle' && <rect x="13" y="25" width="94" height="50" rx="4" {...common} />}
      {shape.id === 'pentagon' && <path d="m60 12 43 32-16 48H33L17 44Z" {...common} />}
      {symmetry && <path d="M60 6v88" stroke="#fff" strokeWidth="3" strokeDasharray="5 5" />}
    </svg>
  )
}

export default function ShapeExplorer({ playerId, language = 'en' }) {
  const text = COPY[language] ?? COPY.en
  const { games, saveGameResult, storageError } = useGameProgress(playerId)
  const { addPoints, flush } = useScoreSync({ userId: playerId })
  const record = games[GAME_ID] ?? {}
  const [tab, setTab] = useState('discover')
  const [selected, setSelected] = useState(SHAPES[1])
  const [rotation, setRotation] = useState(0)
  const [symmetry, setSymmetry] = useState(false)
  const [placed, setPlaced] = useState({})
  const [score, setScore] = useState(0)
  const [challengeDone, setChallengeDone] = useState(false)
  const [notice, setNotice] = useState('')
  const completed = Object.keys(placed).length === SHAPES.length
  const labels = useMemo(() => Object.fromEntries(SHAPES.map((shape) => [shape.id, shape[language] ?? shape.en])), [language])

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
  const acceptBin = (shape, bin) => {
    if (placed[shape.id]) return
    const right = shape.sides === bin.sides
    if (right) {
      playSound('correct')
      setPlaced((previous) => ({ ...previous, [shape.id]: true }))
      setNotice(text.correct)
      markComplete(2)
    } else {
      playSound('wrong')
      setNotice(text.tryAgain)
    }
  }
  const answerChallenge = (shape) => {
    if (shape.vertices === 3) {
      setNotice(text.correct)
      markComplete(5)
    } else {
      setNotice(text.tryAgain)
      playSound('wrong')
    }
  }
  const newChallenge = () => { setPlaced({}); setScore(0); setChallengeDone(false); setNotice(''); setTab('sort') }
  const bins = [{ sides: 0, label: text.circleBin }, { sides: 3, label: text.triangles }, { sides: 4, label: text.fourSides }, { sides: 5, label: text.fiveSides }]

  return (
    <main className="se game-fs-shape-explorer" lang={language}>
      <header className="se-header game-fs-header"><div><h1>{text.title}</h1><p>{text.intro}</p></div><GameFullscreenButton /></header>
      {storageError && <p role="alert">{text.storage}</p>}
      <nav className="se-tabs" aria-label={text.title}>{[['discover', text.discover], ['sort', text.sort], ['challenge', text.challenge]].map(([id, label]) => <button type="button" key={id} aria-pressed={tab === id} onClick={() => { setTab(id); setNotice('') }}>{label}</button>)}</nav>
      {tab === 'discover' && <section className="se-panel" aria-labelledby="se-discover-heading">
        <div className="se-shape-list" aria-label={text.choose}>{SHAPES.map((shape) => <button type="button" key={shape.id} aria-pressed={selected.id === shape.id} onClick={() => { setSelected(shape); setRotation(0) }}><ShapeDrawing shape={shape} />{labels[shape.id]}</button>)}</div>
        <div className="se-inspect"><ShapeDrawing shape={selected} rotation={rotation} symmetry={symmetry} /><h2 id="se-discover-heading">{labels[selected.id]}</h2><p>{text.sides}: {selected.sides || '∞'} · {text.edges}: {selected.edges} · {text.vertices}: {selected.vertices} · {text.angles}: {selected.angles[language] ?? selected.angles.en} · {text.faces}: 1</p>
          <div className="se-actions"><button type="button" onClick={() => setRotation((value) => (value + 45) % 360)}>↻ {text.rotate}</button><button type="button" aria-pressed={symmetry} onClick={() => setSymmetry((value) => !value)}>{symmetry ? text.hideSymmetry : text.symmetry}</button></div>
          {symmetry && <p className="se-note">{text.symmetryLine}</p>}
        </div>
      </section>}
      {tab === 'sort' && <section className="se-panel se-sort" aria-labelledby="se-sort-heading"><div className="se-sort-instructions"><h2 id="se-sort-heading">{text.sortPrompt}</h2><p>{text.score(score)}</p></div>
        <div className="se-sort-shapes">{SHAPES.map((shape) => <button type="button" key={shape.id} draggable={!placed[shape.id]} disabled={placed[shape.id]} onDragStart={(event) => event.dataTransfer.setData('text/plain', shape.id)} onClick={() => { setSelected(shape); setNotice(`${labels[shape.id]} — ${text.vertices}: ${shape.vertices}`) }} aria-label={`${labels[shape.id]}${placed[shape.id] ? ' ✓' : ''}`}><ShapeDrawing shape={shape} />{labels[shape.id]}</button>)}</div>
        <div className="se-bins">{bins.map((bin) => <button type="button" key={bin.sides} className="se-bin" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const shape = SHAPES.find((item) => item.id === event.dataTransfer.getData('text/plain')); if (shape) acceptBin(shape, bin) }} onClick={() => acceptBin(selected, bin)}><strong>{bin.label}</strong><span>{SHAPES.filter((shape) => shape.sides === bin.sides && placed[shape.id]).map((shape) => labels[shape.id]).join(' · ')}</span></button>)}</div>
        {completed && <div className="se-finish"><p>{text.done}</p><button type="button" onClick={newChallenge}>{text.next}</button></div>}
      </section>}
      {tab === 'challenge' && <section className="se-panel se-challenge" aria-labelledby="se-challenge-heading"><h2 id="se-challenge-heading">{text.identify}</h2><div>{SHAPES.map((shape) => <button type="button" key={shape.id} onClick={() => answerChallenge(shape)}><ShapeDrawing shape={shape} />{labels[shape.id]}</button>)}</div></section>}
      <p className="se-notice" role="status" aria-live="polite">{notice}</p>
      <p className="se-best">{text.score(Math.max(record.bestScore ?? 0, score))}</p>
    </main>
  )
}
