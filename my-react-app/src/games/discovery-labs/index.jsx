import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GameFullscreenButton } from '../../arcade/GameFullscreen.jsx'
import { useMuted } from '../../arcade/preferences.js'
import { useGameProgress } from '../../hooks/useGameProgress.js'
import { useGameChime } from '../../shared/hooks/useGameChime.js'
import { formatDigits } from '../../utils/mathHeroText.js'
import { HABITATS, MODES } from './content.js'
import { answerDiscovery, INITIAL_WEATHER, nextDiscovery, rewards, startDiscovery, weatherAnswer, weatherStages } from './engine.js'
import { DISCOVERY_TEXT } from './text.js'
import './discovery.css'

const GAME_ID = 'sky-science-explorer'

function WeatherLab({ weather, setWeather, disabled, text }) {
  const stages = weatherStages(weather)
  return (
    <>
      <p className="discovery-hint">{text.weatherHint}</p>
      <div className="discovery-weather" aria-label={[text.water, stages.vapour && text.vapour, stages.cloud && text.cloud, stages.rain && text.rain].filter(Boolean).join(' · ')}>
        <span className="weather-sun" aria-hidden="true">{weather.sun ? '☀️' : '🌤️'}</span>
        <span className="weather-cloud" aria-hidden="true">{stages.rain ? '🌧️' : stages.cloud ? '☁️' : '〰️'}</span>
        <span className="weather-vapour" aria-hidden="true">{stages.vapour ? '↑ ↑ ↑' : ''}</span>
        <span className="weather-water" aria-hidden="true">🌊 🌊 🌊</span>
        <span className="weather-label">{stages.rain ? text.rain : stages.cloud ? text.cloud : stages.vapour ? text.vapour : text.water}</span>
      </div>
      <div className="discovery-controls">
        {['sun', 'cool', 'drops'].map((key, index) => (
          <button type="button" className="discovery-control" key={key} aria-pressed={weather[key]} disabled={disabled} onClick={() => setWeather((previous) => ({ ...previous, [key]: !previous[key] }))}>
            <span aria-hidden="true">{['☀️', '💨', '💧'][index]}</span> {text[key]} <strong>{weather[key] ? text.on : text.off}</strong>
          </button>
        ))}
      </div>
    </>
  )
}

export default function SkyScienceExplorer({ playerId, language }) {
  const text = DISCOVERY_TEXT[language] ?? DISCOVERY_TEXT.en
  const { games, saveGameResult, storageError } = useGameProgress(playerId)
  const { muted, toggleMuted } = useMuted()
  const sound = useGameChime(muted)
  const [selected, setSelected] = useState('weather')
  const [round, setRound] = useState(null)
  const [weather, setWeather] = useState(INITIAL_WEATHER)
  const [wrong, setWrong] = useState(false)
  const roundRef = useRef(null)
  const nextRef = useRef(null)
  const number = (value) => formatDigits(String(value), language)

  useEffect(() => {
    if (round?.solved && !round.finished) nextRef.current?.focus()
  }, [round?.solved, round?.finished])

  const start = () => {
    const next = startDiscovery(selected)
    roundRef.current = next
    setRound(next)
    setWeather({ ...INITIAL_WEATHER })
    setWrong(false)
  }
  const answer = (correct) => {
    const current = roundRef.current
    if (!current || current.solved || current.finished) return
    const next = answerDiscovery(current, correct)
    roundRef.current = next
    setRound(next)
    setWrong(!correct)
    sound(correct ? 'correct' : 'wrong')
  }
  const advance = () => {
    const current = roundRef.current
    if (!current || !current.solved || current.finished) return
    const next = nextDiscovery(current)
    roundRef.current = next
    setRound(next)
    setWrong(false)
    if (next.finished) {
      const { stars, xp } = rewards(next.mistakes, MODES[next.mode].steps.length)
      saveGameResult(GAME_ID, (previous) => ({
        ...previous,
        plays: (previous.plays ?? 0) + 1,
        bestStars: { ...previous.bestStars, [next.mode]: Math.max(previous.bestStars?.[next.mode] ?? 0, stars) },
      }), xp)
      sound('complete')
    }
  }
  const switchLab = () => { roundRef.current = null; setRound(null); setWrong(false) }
  const mode = round && MODES[round.mode]
  const step = mode?.steps[round.step]
  const result = round?.finished ? rewards(round.mistakes, mode.steps.length) : null

  return (
    <div className="discovery" lang={language}>
      <header className="discovery-header game-fs-header">
        <div><p className="discovery-eyebrow">✦ {text.intro}</p><h1>{text.title}</h1></div>
        <div className="discovery-header-actions">
          <button type="button" className="discovery-sound" onClick={toggleMuted} aria-label={muted ? text.soundOn : text.soundOff} aria-pressed={!muted}>{muted ? '🔇' : '🔊'}</button>
          <GameFullscreenButton />
        </div>
      </header>
      {storageError && <p className="discovery-error" role="alert">{storageError}</p>}
      {!round ? (
        <section className="discovery-panel" aria-labelledby="discovery-choose">
          <h2 id="discovery-choose">{text.choose}</h2>
          <div className="discovery-modes">
            {Object.entries(MODES).map(([id, option]) => (
              <button type="button" key={id} className={`discovery-mode${selected === id ? ' is-selected' : ''}`} onClick={() => setSelected(id)} aria-pressed={selected === id}>
                <span className="discovery-mode-icon" aria-hidden="true">{option.icon}</span>
                <strong>{option.title[language]}</strong>
                <span>{option.description[language]}</span>
                <span className="discovery-best">{text.best}: ★ {number(games[GAME_ID]?.bestStars?.[id] ?? 0)}</span>
              </button>
            ))}
          </div>
          <button className="discovery-primary" type="button" onClick={start}>{text.start} →</button>
        </section>
      ) : round.finished ? (
        <section className="discovery-panel discovery-result" aria-labelledby="discovery-complete">
          <span className="discovery-result-icon" aria-hidden="true">🌟</span>
          <h2 id="discovery-complete">{text.complete}</h2>
          <p>{text.result}</p>
          <p className="discovery-stars" aria-label={`${text.stars}: ${number(result.stars)}`}>{'★'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)}</p>
          <p className="discovery-xp">+{number(result.xp)} {text.xp}</p>
          <div className="discovery-actions">
            <button type="button" className="discovery-primary" onClick={start}>{text.again}</button>
            <button type="button" className="discovery-secondary" onClick={switchLab}>{text.switch}</button>
            <Link className="discovery-secondary" to="/?mode=play-learn&category=science">{text.back}</Link>
          </div>
        </section>
      ) : (
        <section className="discovery-panel" aria-labelledby="discovery-question">
          <div className="discovery-round-head">
            <span>{mode.icon} {mode.title[language]}</span>
            <span>{text.step(number(round.step + 1), number(mode.steps.length))}</span>
          </div>
          <h2 id="discovery-question">{step.question[language]}</h2>
          {round.mode === 'weather' ? (
            <>
              <WeatherLab weather={weather} setWeather={setWeather} disabled={round.solved} text={text} />
              {!round.solved && <button className="discovery-primary" type="button" onClick={() => answer(weatherAnswer(round.step, weather))}>{text.check}</button>}
            </>
          ) : (
            <>
              <div className="discovery-question-icon" aria-hidden="true">{step.icon}</div>
              <div className="discovery-options">
                {(step.options ?? HABITATS).map((option) => (
                  <button type="button" key={option.id} className="discovery-option" disabled={round.solved} onClick={() => answer(option.id === step.answer)}>
                    <span aria-hidden="true">{option.icon}</span><strong>{option.label[language]}</strong>
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="discovery-feedback" role="status" aria-live="polite">
            {wrong && <p className="discovery-try">{text.tryAgain}</p>}
            {round.solved && <div className="discovery-fact"><strong>✦ {text.correct} {text.didYouKnow}</strong><p>{step.fact[language]}</p></div>}
          </div>
          {round.solved && <button ref={nextRef} className="discovery-primary" type="button" onClick={advance}>{round.step + 1 === mode.steps.length ? text.finish : text.next} →</button>}
          <button className="discovery-link" type="button" onClick={switchLab}>{text.switch}</button>
        </section>
      )}
    </div>
  )
}
