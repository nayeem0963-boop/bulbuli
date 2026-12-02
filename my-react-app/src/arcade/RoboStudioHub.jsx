import { useEffect, useMemo, useRef, useState } from 'react'
import { useGameProgress } from '../hooks/useGameProgress.js'
import { playToySound } from '../utils/toyAudio.js'
import {
  ARROWS, BEAT_PRESETS, COMMANDS, MAX_COMMANDS, MAX_PAGE_ITEMS, MISSIONS, PUZZLES, TEMPOS, countNotes, emptyBeat, hasPixels, initialPosition,
  pageHtml, pageRewards, paintPixels, parseBeat, puzzleKey, stepMission,
} from './roboStudioLogic.js'
import robotMascot from '../assets/learning-robot.svg'
import './robo-studio.css'

const COPY = {
  en: {
    eyebrow: 'MAKE • CODE • PLAY', title: 'Meet Bibo, your build buddy!', subtitle: 'Program a tiny robot, make a glowing face, and invent a beat.', remote: 'Bibo remote', wave: 'Wave', dance: 'Dance', spin: '360° spin', heart: 'Heart eyes', turbo: 'Turbo boost', visor: 'Visor glow', interaction: 'Choose an emote or colour to wake Bibo up.',
    arena: 'Program Bibo!', mission: 'Mission', missions: ['Find the star', 'Go around the wall', 'Collect the gem', 'Zig-zag', 'Gem on the way', 'The gem maze'], start: 'Start', goal: 'Goal', obstacle: 'Wall', gem: 'Gem', command: 'Add a command', move: 'Move forward', left: 'Turn left', right: 'Turn right', jump: 'Jump & spin', beep: 'Beep melody', flash: 'Flash rainbow', repeat: 'Repeat previous 2×', run: 'Run program', step: 'Step', reset: 'Reset', clear: 'Clear code', remove: 'Undo last block', code: 'Live JavaScript', ready: 'Build a route to the star.', won: 'Mission complete! +50 XP', blocked: 'Bibo found a wall. Try another route.',
    maker: 'Maker Lab', pixel: 'LED pixel face designer', draw: 'Draw', erase: 'Erase', presets: 'Presets', smile: 'Smile', heartPreset: 'Heart', kitty: 'Kitty', robot: 'Robot', clearPixels: 'Clear', sendVisor: "Send to Bibo’s visor", sent: 'Your pixel art is on Bibo’s visor!', beat: 'Synth Beat Bot', playBeat: 'Play beat', stopBeat: 'Stop beat', clearBeat: 'Clear beat',
    web: 'HTML & Web Bot Builder', tag: 'Choose a tag', text: 'Your words', render: 'Build page', preview: 'Safe preview', built: 'Nice page! +10 XP', logic: 'Robo Logic Puzzle', puzzle: '🌱  🌿  🌱  ?', solve: 'Pick what comes next', correct: 'That’s the pattern! +10 XP', tryAgain: 'Try another answer.', games: 'More things to build', maxBlocks: 'The code is full. Run or remove a block.',
    mirror: 'Mirror', sentXp: 'Your pixel art is on Bibo’s visor! +5 XP', speed: 'Speed', slow: 'Slow', normal: 'Normal', fast: 'Fast', beatPresets: 'Beat ideas', rock: 'Rock', disco: 'Disco', beatXp: 'Nice beat! +10 XP',
    addToPage: 'Add to page', clearPage: 'Clear page', pageEmpty: 'Add a tag to start your page.', pageCode: 'Your HTML', removeItem: 'Remove', pageAdded: 'Added to your page!', fullPage: 'A full page with a heading, text and a button! +15 XP',
    needGem: 'Grab the 💎 first, then reach the ⭐!', gemGot: 'You got the 💎!', gemRule: 'Collect the 💎 first, then reach the ⭐.', gemBonus: 'Bonus: stop on the 💎 for +5 XP.',
    programEnded: 'The program ended before the ⭐. Add blocks or press Reset to try again.', nextPuzzle: 'Next puzzle', puzzleOf: (n, total) => `${n} of ${total}`,
  },
  bn: {
    eyebrow: 'তৈরি • কোড • খেলা', title: 'বিবোর সাথে বানাও!', subtitle: 'রোবটকে নির্দেশ দাও, আলোওয়ালা মুখ আঁকো, আর বিট বানাও।', remote: 'বিবো রিমোট', wave: 'হাত নাড়ো', dance: 'নাচ', spin: '৩৬০° ঘোরো', heart: 'হৃদয় চোখ', turbo: 'টার্বো', visor: 'ভিসরের আলো', interaction: 'বিবোকে জাগাতে ভঙ্গি বা রঙ বেছে নাও।',
    arena: 'বিবোকে প্রোগ্রাম করো!', mission: 'মিশন', missions: ['তারাটি খুঁজে নাও', 'দেয়াল ঘুরে যাও', 'রত্নটি নাও', 'আঁকাবাঁকা পথ', 'পথে রত্ন', 'রত্নের গোলকধাঁধা'], start: 'শুরু', goal: 'লক্ষ্য', obstacle: 'দেয়াল', gem: 'রত্ন', command: 'নির্দেশ যোগ করো', move: 'সামনে যাও', left: 'বাঁয়ে ঘোরো', right: 'ডানে ঘোরো', jump: 'লাফ ও ঘূর্ণি', beep: 'বিপ সুর', flash: 'রংধনু আলো', repeat: 'আগেরটি ২ বার', run: 'প্রোগ্রাম চালাও', step: 'এক ধাপ', reset: 'আবার শুরু', clear: 'কোড মুছো', remove: 'শেষ ব্লক ফেরাও', code: 'জাভাস্ক্রিপ্ট কোড', ready: 'তারার দিকে পথ বানাও।', won: 'মিশন শেষ! +৫০ XP', blocked: 'বিবোর সামনে দেয়াল। অন্য পথ চেষ্টা করো।',
    maker: 'মেকার ল্যাব', pixel: 'এলইডি পিক্সেল মুখ', draw: 'আঁকো', erase: 'মোছো', presets: 'নকশা', smile: 'হাসি', heartPreset: 'হৃদয়', kitty: 'বিড়াল', robot: 'রোবট', clearPixels: 'মুছো', sendVisor: 'বিবোর ভিসরে পাঠাও', sent: 'নকশাটি বিবোর ভিসরে দেখা যাচ্ছে!', beat: 'সিন্থ বিট বট', playBeat: 'বিট চালাও', stopBeat: 'বিট থামাও', clearBeat: 'বিট মুছো',
    web: 'HTML ওয়েব বট', tag: 'ট্যাগ বেছে নাও', text: 'তোমার লেখা', render: 'পাতা বানাও', preview: 'নিরাপদ প্রিভিউ', built: 'সুন্দর পাতা! +১০ XP', logic: 'রোবো লজিক ধাঁধা', puzzle: '🌱  🌿  🌱  ?', solve: 'পরেরটি বেছে নাও', correct: 'ধারাটি ঠিক! +১০ XP', tryAgain: 'অন্য উত্তর চেষ্টা করো।', games: 'আরও তৈরি করো', maxBlocks: 'কোড ভরে গেছে। চালাও বা একটি ব্লক ফেরাও।',
    mirror: 'আয়না', sentXp: 'নকশাটি বিবোর ভিসরে দেখা যাচ্ছে! +৫ XP', speed: 'গতি', slow: 'ধীরে', normal: 'মাঝারি', fast: 'দ্রুত', beatPresets: 'বিটের আইডিয়া', rock: 'রক', disco: 'ডিস্কো', beatXp: 'দারুণ বিট! +১০ XP',
    addToPage: 'পাতায় যোগ করো', clearPage: 'পাতা মুছো', pageEmpty: 'পাতা শুরু করতে একটি ট্যাগ যোগ করো।', pageCode: 'তোমার HTML', removeItem: 'সরাও', pageAdded: 'তোমার পাতায় যোগ হয়েছে!', fullPage: 'শিরোনাম, লেখা আর বোতামসহ পুরো পাতা! +১৫ XP',
    needGem: 'আগে 💎 নাও, তারপর ⭐-এ যাও!', gemGot: 'তুমি 💎 পেয়েছ!', gemRule: 'আগে 💎 নাও, তারপর ⭐-এ পৌঁছাও।', gemBonus: 'বোনাস: 💎-এর ওপর থামলে +৫ XP।',
    programEnded: 'প্রোগ্রাম ⭐-এ পৌঁছানোর আগেই শেষ। ব্লক যোগ করো বা আবার শুরু চাপো।', nextPuzzle: 'পরের ধাঁধা', puzzleOf: (n, total) => `${n} / ${total}`,
  },
}

const GLOW = ['#62e6d0', '#ff9e82', '#ffc95c', '#b99cff']
const PIXEL_PRESETS = {
  Smile: ['00000000', '01100110', '01100110', '00000000', '10000001', '01000010', '00111100', '00000000'],
  Heart: ['00000000', '01100110', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'],
  Kitty: ['10100101', '11111111', '01111110', '01011010', '00000000', '00100100', '01000010', '00000000'],
  Robot: ['00111100', '01111110', '11011011', '11000011', '11111111', '00111100', '01100110', '00000000'],
}
const EMPTY_PIXELS = Array.from({ length: 8 }, () => Array(8).fill(false))
const BEAT_ROWS = ['kick', 'snare', 'hat', 'tone']

function safePixels() {
  try {
    const saved = JSON.parse(localStorage.getItem('bulbuli.bibo-pixels.v1') ?? 'null')
    if (Array.isArray(saved) && saved.length === 8 && saved.every((row) => Array.isArray(row) && row.length === 8 && row.every((cell) => typeof cell === 'boolean'))) return saved
  } catch { /* storage is optional */ }
  return PIXEL_PRESETS.Smile.map((row) => [...row].map((cell) => cell === '1'))
}

function safeBeat() {
  try {
    const saved = parseBeat(JSON.parse(localStorage.getItem('bulbuli.bibo-beat.v1') ?? 'null'))
    if (saved) return saved
  } catch { /* storage is optional */ }
  return emptyBeat()
}

function PixelFace({ pixels, glow, className = '', x, y, width, height }) {
  return (
    <svg className={className} viewBox="0 0 8 8" x={x} y={y} width={width} height={height} role="img" aria-label="8 by 8 pixel face">
      <rect width="8" height="8" rx="0.6" fill="#172336" />
      {pixels.flatMap((row, y) => row.map((on, x) => on ? <rect key={`${x}-${y}`} x={x + 0.13} y={y + 0.13} width="0.74" height="0.74" rx="0.15" fill={glow} /> : null))}
    </svg>
  )
}

function Bibo({ emote, glow, pixels }) {
  return (
    <svg className={`bibo-figure is-${emote}`} viewBox="0 0 240 290" role="img" aria-label="Bibo, the friendly robot">
      <defs><filter id="bibo-glow"><feGaussianBlur stdDeviation="5" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
      <ellipse cx="120" cy="270" rx="65" ry="12" fill="#172336" opacity=".11" />
      <path className="bibo-antenna" d="M120 46V25" fill="none" stroke="#172336" strokeWidth="9" strokeLinecap="round" />
      <circle cx="120" cy="19" r="10" fill={glow} filter="url(#bibo-glow)" />
      <path className="bibo-arm bibo-arm-left" d="M64 164Q32 177 33 205" fill="none" stroke="#172336" strokeWidth="20" strokeLinecap="round" />
      <circle cx="33" cy="207" r="15" fill="#f59e73" stroke="#172336" strokeWidth="6" />
      <path className="bibo-arm bibo-arm-right" d="M176 164Q209 174 207 202" fill="none" stroke="#172336" strokeWidth="20" strokeLinecap="round" />
      <circle cx="207" cy="205" r="15" fill="#f59e73" stroke="#172336" strokeWidth="6" />
      <rect x="56" y="44" width="128" height="117" rx="36" fill="#fefdf8" stroke="#172336" strokeWidth="8" />
      <rect x="70" y="63" width="100" height="70" rx="20" fill="#172336" />
      <PixelFace pixels={pixels} glow={glow} className="bibo-visor-pixels" x={85} y={79} width={70} height={39} />
      <rect x="84" y="176" width="72" height="69" rx="21" fill="#b8e8d7" stroke="#172336" strokeWidth="8" />
      <rect x="98" y="190" width="44" height="12" rx="6" fill="#172336" opacity=".8" />
      <rect x="101" y="210" width="10" height="21" rx="5" fill={glow} /><rect x="115" y="205" width="10" height="26" rx="5" fill={glow} /><rect x="129" y="200" width="10" height="31" rx="5" fill={glow} />
      <path d="M82 246v13M158 246v13" stroke="#172336" strokeWidth="13" strokeLinecap="round" />
      <ellipse className="bibo-thruster" cx="83" cy="263" rx="12" ry="8" fill="#ff9e4c" opacity=".85" /><ellipse className="bibo-thruster" cx="157" cy="263" rx="12" ry="8" fill="#ff9e4c" opacity=".85" />
    </svg>
  )
}

export default function RoboStudioHub({ playerId, language = 'en' }) {
  const t = COPY[language] ?? COPY.en
  const { games, saveGameResult } = useGameProgress(playerId)
  const record = games['roboforge-3d'] ?? {}
  const rewardKeys = useRef(new Set(Array.isArray(record.v3RewardKeys) ? record.v3RewardKeys : []))
  const [emote, setEmote] = useState('idle')
  const [glow, setGlow] = useState(GLOW[0])
  const [missionIndex, setMissionIndex] = useState(0)
  const mission = MISSIONS[missionIndex]
  const [position, setPosition] = useState(() => initialPosition(MISSIONS[0]))
  const [commands, setCommands] = useState(['move', 'move', 'move', 'move'])
  const [stepIndex, setStepIndex] = useState(0)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [running, setRunning] = useState(false)
  const [complete, setComplete] = useState(false)
  const [gemTaken, setGemTaken] = useState(false)
  const [puzzleIndex, setPuzzleIndex] = useState(0)
  const [status, setStatus] = useState('')
  const [pixels, setPixels] = useState(safePixels)
  const [sentPixels, setSentPixels] = useState(() => safePixels())
  const [tool, setTool] = useState('draw')
  const [beat, setBeat] = useState(safeBeat)
  const [tempo, setTempo] = useState('normal')
  const [mirror, setMirror] = useState(false)
  const [pixelStatus, setPixelStatus] = useState('')
  const [beatStatus, setBeatStatus] = useState('')
  const [playingBeat, setPlayingBeat] = useState(false)
  const [activeBeat, setActiveBeat] = useState(-1)
  const [tag, setTag] = useState('h1')
  const [webText, setWebText] = useState('Hello, Bulbuli!')
  const [page, setPage] = useState([])
  const [pageStatus, setPageStatus] = useState('')
  const [logicAnswer, setLogicAnswer] = useState('')
  const [logicStatus, setLogicStatus] = useState('')
  const runTimer = useRef(null)
  const pageIds = useRef(0)
  const beatIndex = useRef(0)
  const beatRef = useRef(beat)

  const awardOnce = (key, amount) => {
    if (rewardKeys.current.has(key)) return false
    rewardKeys.current.add(key)
    saveGameResult('roboforge-3d', (previous) => ({
      ...previous,
      v3RewardKeys: [...new Set([...(Array.isArray(previous.v3RewardKeys) ? previous.v3RewardKeys : []), key])],
    }), amount)
    return true
  }

  useEffect(() => {
    try { localStorage.setItem('bulbuli.bibo-pixels.v1', JSON.stringify(pixels)) } catch { /* pixel art remains available this visit */ }
  }, [pixels])

  useEffect(() => { beatRef.current = beat }, [beat])
  useEffect(() => {
    try { localStorage.setItem('bulbuli.bibo-beat.v1', JSON.stringify(beat)) } catch { /* the beat stays on screen this visit */ }
  }, [beat])

  useEffect(() => () => clearTimeout(runTimer.current), [])

  useEffect(() => {
    if (!playingBeat) return undefined
    const timer = setInterval(() => {
      const index = beatIndex.current % 8
      setActiveBeat(index)
      BEAT_ROWS.forEach((row, rowIndex) => { if (beatRef.current[rowIndex][index]) playToySound(row) })
      beatIndex.current += 1
    }, TEMPOS[tempo])
    return () => clearInterval(timer)
  }, [playingBeat, tempo])

  const codePreview = useMemo(() => commands.map((command, index) => {
    const line = {
      move: 'moveForward();', left: 'turnLeft();', right: 'turnRight();', jump: 'jumpAndSpin();',
      beep: 'beepMelody();', flash: 'flashRainbow();', repeat: 'repeatPrevious(2);',
    }[command]
    return `${index + 1}. ${line}`
  }).join('\n'), [commands])

  // what happens on screen after one command (shared by Step and Run)
  const finishMove = (result) => {
    setPosition(result.position)
    if (result.gemJustTaken) {
      setGemTaken(true)
      setStatus(t.gemGot)
      if (!mission.needsGem) awardOnce(`gem-${missionIndex}`, 5)
      playToySound('chime')
    }
    if (result.won) {
      setComplete(true)
      setStatus(t.won)
      awardOnce(`mission-${missionIndex}`, 50)
      playToySound('fanfare')
    } else if (result.needGem) setStatus(t.needGem)
    else if (result.blocked) setStatus(t.blocked)
    else if (!result.gemJustTaken && !complete) setStatus(t.ready)
  }

  const runStep = () => {
    const command = commands[stepIndex]
    if (!command) { setStatus(t.programEnded); return }
    setActiveIndex(stepIndex)
    if (command === 'beep') playToySound('chime')
    if (command === 'flash') setGlow(GLOW[(stepIndex + 1) % GLOW.length])
    finishMove(stepMission(mission, { position, gem: gemTaken }, command, commands[stepIndex - 1]))
    setStepIndex((index) => Math.min(commands.length, index + 1))
  }

  const runProgram = () => {
    if (running || complete || !commands.length) return
    let index = stepIndex
    let state = { position, gem: gemTaken }
    if (index >= commands.length) { // it already ran to the end: run it again from the start
      index = 0
      state = { position: initialPosition(mission), gem: false }
      setPosition(state.position)
      setGemTaken(false)
    }
    setRunning(true)
    let told = false // a wall or a missing gem was already explained
    const tick = () => {
      if (index >= commands.length) {
        setRunning(false)
        if (!told) setStatus(t.programEnded)
        return
      }
      const command = commands[index]
      const previous = commands[index - 1]
      setActiveIndex(index)
      index += 1
      setStepIndex(index)
      if (command === 'beep') playToySound('chime')
      if (command === 'flash') setGlow(GLOW[index % GLOW.length])
      const result = stepMission(mission, state, command, previous)
      state = { position: result.position, gem: result.gem }
      told = result.blocked || result.needGem
      finishMove(result)
      if (result.won) { setRunning(false); return }
      runTimer.current = setTimeout(tick, 420)
    }
    runTimer.current = setTimeout(tick, 80)
  }

  const resetMission = (nextMission = missionIndex) => {
    clearTimeout(runTimer.current)
    setRunning(false)
    setMissionIndex(nextMission)
    setPosition(initialPosition(MISSIONS[nextMission]))
    setStepIndex(0)
    setActiveIndex(-1)
    setComplete(false)
    setGemTaken(false)
    setStatus(t.ready)
  }

  const addCommand = (command) => {
    if (commands.length >= MAX_COMMANDS) { setStatus(t.maxBlocks); return }
    setCommands((current) => [...current, command])
    playToySound('pop')
  }

  const setPreset = (name) => setPixels(PIXEL_PRESETS[name].map((row) => [...row].map((cell) => cell === '1')))
  const togglePixel = (x, y) => setPixels((current) => paintPixels(current, x, y, tool, mirror))

  const addToPage = () => {
    if (!webText.trim()) return
    if (page.length >= MAX_PAGE_ITEMS) { setPageStatus(t.maxBlocks); return }
    const items = [...page, { id: `page-${pageIds.current += 1}`, tag, text: webText.trim() }]
    setPage(items)
    const earned = pageRewards(items).filter((reward) => awardOnce(reward.key, reward.xp))
    setPageStatus(earned.some((reward) => reward.key === 'web-builder-page') ? t.fullPage : earned.length ? t.built : t.pageAdded)
    playToySound('chime')
  }

  const toggleBeat = () => {
    beatIndex.current = 0
    setBeatStatus('')
    if (!playingBeat && countNotes(beat) >= 6 && awardOnce('beat-maker', 10)) setBeatStatus(t.beatXp)
    setPlayingBeat((value) => !value)
  }

  const sendPixels = () => {
    setSentPixels(pixels)
    playToySound('chime')
    setPixelStatus(hasPixels(pixels) && awardOnce('pixel-face', 5) ? t.sentXp : t.sent)
  }

  const puzzle = PUZZLES[puzzleIndex]
  const chooseLogic = (answer) => {
    setLogicAnswer(answer)
    if (answer === puzzle.answer) {
      setLogicStatus(t.correct)
      awardOnce(puzzleKey(puzzleIndex), 10)
      playToySound('chime')
    } else {
      setLogicStatus(t.tryAgain)
      playToySound('buzzer')
    }
  }
  const nextPuzzle = () => { setPuzzleIndex((index) => (index + 1) % PUZZLES.length); setLogicAnswer(''); setLogicStatus('') }

  return (
    <section className="robo-studio-hub" aria-labelledby="robo-hub-title" lang={language}>
      <div className="robo-hub-hero">
        <div className="robo-hub-copy">
          <p className="robo-eyebrow">{t.eyebrow}</p>
          <h1 id="robo-hub-title">{t.title}</h1>
          <p>{t.subtitle}</p>
          <div className="robo-remote" aria-label={t.remote}>
            <h2>{t.remote}</h2>
            <div className="robo-remote-actions">
              {['wave', 'dance', 'spin', 'heart', 'turbo'].map((action, index) => (
                <button key={action} type="button" onClick={() => { setEmote(action); awardOnce(`emote-${action}`, 2); playToySound(index === 4 ? 'fanfare' : 'pop') }}>
                  {['👋', '💃', '🌀', '💖', '🚀'][index]} {t[action]}
                </button>
              ))}
            </div>
            <p>{t.visor}</p>
            <div className="robo-glow-options">
              {GLOW.map((color) => <button key={color} type="button" aria-label={`${t.visor} ${color}`} aria-pressed={glow === color} style={{ '--glow': color }} onClick={() => { setGlow(color); awardOnce(`glow-${color}`, 1) }} />)}
            </div>
            <small>{t.interaction}</small>
          </div>
        </div>
        <div className="bibo-portal"><div className="bibo-orbit" aria-hidden="true"><i>✦</i><i>◆</i><i>●</i></div><img className="robo-legacy-guide" src={robotMascot} alt="" width="75" height="90" /><Bibo emote={emote} glow={glow} pixels={sentPixels} /></div>
      </div>

      <section className="robo-panel robo-program" aria-labelledby="robo-program-title">
        <header className="robo-panel-heading"><div><p className="robo-eyebrow">{t.arena}</p><h2 id="robo-program-title">{t.arena}</h2></div>
          <label>{t.mission}<select value={missionIndex} onChange={(event) => resetMission(Number(event.target.value))}>{t.missions.map((name, index) => <option key={name} value={index}>{index + 1}. {name}</option>)}</select></label>
        </header>
        <div className="robo-program-grid">
          <div className="robo-arena" role="group" aria-label={t.arena}>
            {Array.from({ length: 25 }, (_, index) => {
              const x = index % 5; const y = Math.floor(index / 5)
              const wall = mission.walls.some(([wx, wy]) => wx === x && wy === y)
              const start = mission.start[0] === x && mission.start[1] === y
              const goal = mission.goal[0] === x && mission.goal[1] === y
              const gem = !gemTaken && mission.gem[0] === x && mission.gem[1] === y
              const bot = position.x === x && position.y === y
              return <div key={index} role={wall || goal || gem || start || bot ? 'img' : undefined} aria-hidden={wall || goal || gem || start || bot ? undefined : true} className={`robo-cell${wall ? ' is-wall' : ''}${goal ? ' is-goal' : ''}${start ? ' is-start' : ''}`} aria-label={bot ? 'Bibo' : wall ? t.obstacle : goal ? t.goal : gem ? t.gem : start ? t.start : undefined}>
                {wall ? '🧱' : bot ? <span className="robo-mini-bot">🤖<i className="robo-facing" aria-hidden="true">{ARROWS[position.direction]}</i></span> : goal ? '⭐' : gem ? '💎' : start ? 'S' : ''}
              </div>
            })}
          </div>
          <div className="robo-program-controls">
            <p className="robo-status">{mission.needsGem ? t.gemRule : t.gemBonus}</p>
            <p className="robo-label">{t.command}</p>
            <div className="robo-command-palette">{COMMANDS.map((command, index) => <button key={command} type="button" disabled={running || complete || commands.length >= MAX_COMMANDS} onClick={() => addCommand(command)}><span>{['⬆️', '↶', '↷', '🌀', '♪', '🌈', '⟳'][index]}</span>{t[command]}</button>)}</div>
            <ol className="robo-blocks" aria-label={t.code}>{commands.map((command, index) => <li key={`${command}-${index}`} className={activeIndex === index ? 'is-active' : ''}><span>{index + 1}</span>{t[command]}</li>)}</ol>
            <div className="robo-action-row">
              <button type="button" disabled={running || complete} onClick={() => runStep()}>{t.step}</button>
              <button type="button" disabled={running || complete} onClick={runProgram}>{t.run}</button>
              <button type="button" onClick={() => resetMission()}>{t.reset}</button>
            </div>
            <div className="robo-action-row is-secondary"><button type="button" onClick={() => { setCommands([]); setStepIndex(0); setStatus(t.ready) }}>{t.clear}</button><button type="button" onClick={() => { setCommands((current) => current.slice(0, -1)); setStepIndex((current) => Math.min(current, commands.length - 1)) }}>{t.remove}</button></div>
            <pre className="robo-code"><strong>{t.code}</strong><code>{codePreview || '// ...'}</code></pre>
            <p className="robo-status" role="status" aria-live="polite">{status || (complete ? t.won : t.ready)}</p>
          </div>
        </div>
      </section>

      <section className="robo-panel" aria-labelledby="robo-maker-title">
        <p className="robo-eyebrow">{t.maker}</p><h2 id="robo-maker-title">{t.maker}</h2>
        <div className="robo-maker-grid">
          <div className="robo-tool-card">
            <h3>{t.pixel}</h3>
            <div className="robo-pixel-tools"><button type="button" aria-pressed={tool === 'draw'} onClick={() => setTool('draw')}>{t.draw}</button><button type="button" aria-pressed={tool === 'erase'} onClick={() => setTool('erase')}>{t.erase}</button><button type="button" aria-pressed={mirror} onClick={() => setMirror((value) => !value)}>↔ {t.mirror}</button></div>
            <div className="robo-pixel-grid" role="group" aria-label={t.pixel}>{pixels.flatMap((row, y) => row.map((cell, x) => <button key={`${x}-${y}`} type="button" aria-label={`${x + 1}, ${y + 1}: ${cell ? 'on' : 'off'}`} aria-pressed={cell} style={{ '--pixel-color': glow }} className={cell ? 'is-on' : ''} onClick={() => togglePixel(x, y)} />))}</div>
            <p className="robo-label">{t.presets}</p><div className="robo-preset-row">{['Smile', 'Heart', 'Kitty', 'Robot'].map((name) => <button key={name} type="button" onClick={() => setPreset(name)}>{t[name === 'Heart' ? 'heartPreset' : name.toLowerCase()]}</button>)}</div>
            <div className="robo-action-row"><button type="button" onClick={() => setPixels(EMPTY_PIXELS.map((row) => [...row]))}>{t.clearPixels}</button><button type="button" onClick={sendPixels}>{t.sendVisor}</button></div>
            <p role="status" className="robo-status">{pixelStatus}</p>
          </div>
          <div className="robo-tool-card robo-beat-card">
            <h3>{t.beat}</h3><div className="robo-beat-board" aria-label={t.beat}>
              {BEAT_ROWS.map((row, rowIndex) => <div className="robo-beat-row" key={row}><span>{['🥁', '👏', '♬', '🎹'][rowIndex]}</span>{beat[rowIndex].map((active, colIndex) => <button key={colIndex} type="button" aria-label={`${row} ${colIndex + 1}`} aria-pressed={active} className={`${active ? 'is-on' : ''}${activeBeat === colIndex ? ' is-playing' : ''}`} onClick={() => setBeat((current) => current.map((values, y) => values.map((value, x) => y === rowIndex && x === colIndex ? !value : value)))} />)}</div>)}
            </div>
            <div className="robo-action-row"><button type="button" onClick={toggleBeat}>{playingBeat ? t.stopBeat : t.playBeat}</button><button type="button" onClick={() => { setPlayingBeat(false); setBeat(emptyBeat()) }}>{t.clearBeat}</button></div>
            <p className="robo-label">{t.beatPresets}</p>
            <div className="robo-preset-row">{Object.keys(BEAT_PRESETS).map((name) => <button key={name} type="button" onClick={() => setBeat(BEAT_PRESETS[name].map((row) => [...row]))}>{t[name]}</button>)}</div>
            <div className="robo-preset-row" role="group" aria-label={t.speed}>{Object.keys(TEMPOS).map((name) => <button key={name} type="button" aria-pressed={tempo === name} onClick={() => setTempo(name)}>{t[name]}</button>)}</div>
            <p role="status" className="robo-status">{beatStatus}</p>
          </div>
        </div>
      </section>

      <section className="robo-panel robo-mini-labs">
        <div className="robo-tool-card"><h2>{t.web}</h2><label>{t.tag}<select value={tag} onChange={(event) => setTag(event.target.value)}><option value="h1">&lt;h1&gt;</option><option value="p">&lt;p&gt;</option><option value="button">&lt;button&gt;</option></select></label><label>{t.text}<input maxLength={48} value={webText} onChange={(event) => setWebText(event.target.value)} /></label>
          <div className="robo-action-row"><button type="button" disabled={!webText.trim() || page.length >= MAX_PAGE_ITEMS} onClick={addToPage}>{t.addToPage}</button><button type="button" disabled={!page.length} onClick={() => { setPage([]); setPageStatus('') }}>{t.clearPage}</button></div>
          <div className="robo-web-preview"><strong>{t.preview}</strong>{page.length === 0 && <small>{t.pageEmpty}</small>}{page.map((item) => (
            <div key={item.id} className="robo-web-item">{item.tag === 'h1' ? <h3>{item.text}</h3> : item.tag === 'p' ? <p>{item.text}</p> : <button type="button">{item.text}</button>}<button type="button" className="robo-web-x" aria-label={`${t.removeItem}: ${item.text}`} onClick={() => setPage((items) => items.filter((entry) => entry.id !== item.id))}>×</button></div>
          ))}</div>
          <pre className="robo-code"><strong>{t.pageCode}</strong><code>{pageHtml(page)}</code></pre>
          {pageStatus && <p className="robo-status" role="status">{pageStatus}</p>}</div>
        <div className="robo-tool-card"><h2>{t.logic} <small>{t.puzzleOf(puzzleIndex + 1, PUZZLES.length)}</small></h2><p className="robo-logic-sequence">{puzzle.sequence}</p><p>{t.solve}</p><div className="robo-logic-options">{puzzle.options.map((answer) => <button key={answer} type="button" aria-pressed={logicAnswer === answer} onClick={() => chooseLogic(answer)}>{answer}</button>)}</div><p className="robo-status" role="status" aria-live="polite">{logicStatus}</p>{logicAnswer === puzzle.answer && <button type="button" onClick={nextPuzzle}>{t.nextPuzzle}</button>}</div>
      </section>
    </section>
  )
}
