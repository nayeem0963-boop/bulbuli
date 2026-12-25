import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getGame, ZONE_ICONS } from '../games/registry.js'
import { useGameProgress } from '../hooks/useGameProgress.js'
import { useAuth } from '../auth/AuthContext.jsx'
import SaveProgressBanner from '../auth/SaveProgressBanner.jsx'
import InstallPwaBanner from '../pwa/InstallPwaBanner.jsx'
import BuddyInviteCard from '../buddies/BuddyInviteCard.jsx'
import { requestedHomeMode, searchWithoutMode } from '../games/categories.js'
import { formatDigits } from '../utils/mathHeroText.js'
import {
  CATALOG_FILTERS, CATEGORY_LABELS, entriesFor, getCatalogEntry, hasModePicker,
} from '../catalog/learningCatalog.js'
import CatalogTile from '../catalog/CatalogTile.jsx'
import ArcadeHeader from './ArcadeHeader.jsx'
import CategoryPills from './CategoryPills.jsx'
import SubjectExplorer from './SubjectExplorer.jsx'
import { playToySound } from '../utils/toyAudio.js'
import { homeModePreference, useHomeMode, useLanguage, useMuted } from './preferences.js'
import { MOCHI_LINES, speakAsMochi } from './mochiVoice.js'
import { useDeferredMount } from './deferredMount.js'
import { withLiveModes } from '../catalog/liveModes.js'
import { homeCounts, modeWithFilter } from './homeCatalog.js'
import { ARCADE_TEXT } from './text.js'
import {
  launchedGameFromSearch, learnEntryFromSearch, legacyModeFromSearch, playPath, searchWithoutLegacyCategory,
  useGameCategory,
} from './zone.js'
import './arcade.css'
import './landing.css'
import './v3-interactions.css'
import LegalLinks from '../privacy/LegalLinks.jsx'

// The game launcher (and the game inside it) load only when a launcher tile is opened.
const GameModal = lazy(() => import('./GameModal.jsx'))
const MochiBulbulScene = lazy(() => import('../components/scenes/MochiBulbulScene.jsx'))

// The mode picker for a catalogue card with several modes ('?learn=<entry>', src/catalog/ModePicker.jsx).
const ModePicker = lazy(() => import('../catalog/ModePicker.jsx'))
// Only the Build & Create view needs the robot studio and the web bot builder.
const RoboStudioHubChunk = lazy(() => import('./RoboStudioHub.jsx'))
// If its files cannot be downloaded (offline, or replaced by a new release) only this section is replaced.
class RoboStudioBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    const bn = this.props.language === 'bn'
    return (
      <div className="game-message" role="alert">
        <p>{bn ? 'এই অংশটি লোড করা যায়নি।' : 'This part could not load.'}</p>
        <button type="button" className="arcade-cta" onClick={() => window.location.reload()}>
          {bn ? 'পাতাটি আবার লোড করো' : 'Reload the page'}
        </button>
      </div>
    )
  }
}

const RoboStudioHub = (props) => (
  <RoboStudioBoundary language={props.language}>
    <Suspense fallback={null}><RoboStudioHubChunk {...props} /></Suspense>
  </RoboStudioBoundary>
)

/** The launcher dialog for '?play=<id>', when that game opens in one. */
function Launcher({ language, text, playerId, category }) {
  const { search, state } = useLocation()
  const navigate = useNavigate()
  const game = getGame(launchedGameFromSearch(search))
  const close = useCallback(() => {
    // opened from a tile: step back, so Back after closing doesn't reopen it; opened from a link: just leave
    if (state?.fromTile) navigate(-1)
    else navigate(playPath(category, search), { replace: true })
  }, [navigate, state, category, search])
  if (!game || game.launch !== 'modal') return null
  return (
    <Suspense fallback={null}>
      <GameModal game={game} playerId={playerId} language={language} text={text} onClose={close} />
    </Suspense>
  )
}

/** The mode picker for '?learn=<entry>', when that catalogue card has several modes. */
function LearnDialog({ language, text, category }) {
  const { search, state } = useLocation()
  const navigate = useNavigate()
  const entry = withLiveModes(getCatalogEntry(learnEntryFromSearch(search)))
  const close = useCallback(() => {
    if (state?.fromTile) navigate(-1)
    else navigate(playPath(category, search), { replace: true })
  }, [navigate, state, category, search])
  if (!entry || !hasModePicker(entry)) return null
  return (
    <Suspense fallback={null}>
      <ModePicker entry={entry} language={language} text={text} onClose={close} />
    </Suspense>
  )
}

/** The "More games are hatching" card: shown once, at the end of the last zone on the page. */
function HatchingTile({ text }) {
  return (
    <li className="game-tile is-hatching" aria-label={text.hatchingTitle} style={{ viewTransitionName: 'game-hatching' }}>
      <span className="hatching-egg" aria-hidden="true">🥚</span>
      <h3>{text.hatchingTitle}</h3>
      <p>{text.hatchingText}</p>
    </li>
  )
}

/**
 * One age zone (Play & Learn or Build & Create): its heading, age label, a short description
 * and its own grid of learning-catalogue cards (src/catalog/learningCatalog.js).
 */
function GameZone({ zone, entries, last, language, text, filter, search }) {
  const copy = text.zones[zone]
  const headingId = `zone-${zone}-title`
  const count = formatDigits(entries.length, language)
  return (
    <section className={`game-zone is-${zone}`} aria-labelledby={headingId} data-zone={zone}>
      <header className="game-zone-head">
        <span className="game-zone-icon" aria-hidden="true">{ZONE_ICONS[zone]}</span>
        <div className="game-zone-copy">
          <p className="game-zone-kind">{copy.kind}</p>
          <h2 id={headingId}>{copy.title}</h2>
          <p className="game-zone-text">{copy.text}</p>
        </div>
        <p className="game-zone-tags">
          <span className="game-zone-ages">{copy.ages}</span>
          <span className="game-zone-count">{text.entryCount(count)}</span>
        </p>
      </header>
      {/* re-keyed per filter so browsers without view transitions still get the staggered entrance */}
      <ul key={filter} className="game-grid" data-filter={filter}>
        {entries.map((entry, index) => (
          <CatalogTile key={entry.id} entry={entry} language={language} text={text} category={filter} search={search} index={index} />
        ))}
        {last && <HatchingTile text={text} />}
      </ul>
    </section>
  )
}

/** The hero's "Start playing": scrolls to the games (no change of address) and moves focus there. */
function goToGames(event) {
  const target = document.getElementById('games')
  if (!target) return
  event.preventDefault()
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  target.focus({ preventScroll: true })
}

/**
 * The Play page: the audience pills, then one zone, the mode picked with the header's
 * Play & Learn | Build & Create slider (the other zone isn't rendered at all), then the
 * Bulbuli Buddies invite card. The pills filter that zone and show only the categories it has.
 */
function PlayZone({ language, text, playerId, category, mode }) {
  const { gamification, games, saveGameResult } = useGameProgress(playerId)
  const { profile } = useAuth()
  const { search } = useLocation()
  const { muted } = useMuted()
  const [saying, setSaying] = useState('')
  const showMochi3D = useDeferredMount() // the 3D mascot downloads after first paint, never on Data Saver / 2G
  const sayCount = useRef(0)
  const sayTimer = useRef(0)
  useEffect(() => () => { clearTimeout(sayTimer.current); globalThis.window?.speechSynthesis?.cancel() }, [])
  const [warmupOpen, setWarmupOpen] = useState(false)
  const warmupTrigger = useRef(null)
  const warmupDialog = useRef(null)
  useEffect(() => {
    if (!warmupOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setWarmupOpen(false)
      if (event.key !== 'Tab' || !warmupDialog.current) return
      const items = warmupDialog.current.querySelectorAll('button, input')
      const first = items[0]
      const last = items[items.length - 1]
      const inside = warmupDialog.current.contains(document.activeElement)
      if (event.shiftKey && (!inside || document.activeElement === first)) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && (!inside || document.activeElement === last)) { event.preventDefault(); first.focus() }
    }
    const trigger = warmupTrigger.current
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      trigger?.focus({ preventScroll: true })
    }
  }, [warmupOpen])
  const [warmupInput, setWarmupInput] = useState('')
  const [warmupMessage, setWarmupMessage] = useState('')
  // Signed in: the account's XP (every device). Guest: the XP kept on this device.
  const xp = formatDigits(profile?.xp ?? gamification.totalXp, language)
  const filter = CATALOG_FILTERS.includes(category) ? category : 'all'
  const counts = homeCounts(mode)
  // pills for the learning categories this mode has (All always)
  const pills = CATALOG_FILTERS.filter((id) => id === 'all' || (counts[id] ?? 0) > 0)
  const filterName = (CATEGORY_LABELS[language] ?? CATEGORY_LABELS.en)[filter]
  const count = formatDigits(counts[filter] ?? 0, language)
  const zones = [mode]
    .map((zone) => ({ zone, entries: entriesFor(zone, filter) }))
    .filter(({ entries }) => entries.length > 0)

  const awardMochiTap = () => {
    const lines = MOCHI_LINES[language] ?? MOCHI_LINES.en
    const line = lines[sayCount.current % lines.length]
    sayCount.current += 1
    setSaying(line)
    clearTimeout(sayTimer.current)
    sayTimer.current = setTimeout(() => setSaying(''), speakAsMochi(line, language, { silent: muted }))
    if (games['math-hero']?.bulbuliMochiTap) return
    saveGameResult('math-hero', (previous) => ({ ...previous, bulbuliMochiTap: true }), 5)
    playToySound('chime')
  }

  const submitWarmup = (event) => {
    event.preventDefault()
    if (warmupInput.trim().toLowerCase() !== 'bulbuli') {
      setWarmupMessage(language === 'bn' ? 'আবার চেষ্টা করো — BULBULI টাইপ করো।' : 'Try again: type BULBULI.')
      playToySound('buzzer')
      return
    }
    if (!games['sky-typewriter']?.bulbuliWelcomeWarmup) {
      saveGameResult('sky-typewriter', (previous) => ({ ...previous, bulbuliWelcomeWarmup: true }), 10)
    }
    setWarmupMessage(language === 'bn' ? 'দারুণ! ১০ XP যোগ হয়েছে।' : 'Great typing! 10 XP added.')
    playToySound('fanfare')
  }

  return (
    <>
      <section className="arcade-hero" aria-labelledby="arcade-title">
        <div className="arcade-hero-copy">
          <p className="arcade-bubble">{text.greeting}</p>
          <h1 id="arcade-title">{text.heroTitle} <span>{text.heroTitleAccent}</span></h1>
          <p className="arcade-hero-text">{text.heroText}</p>
          <div className="arcade-hero-actions">
            <a className="arcade-hero-cta" href="#games" onClick={goToGames} aria-label={text.heroCtaLabel}>
              {mode === 'build-create' ? text.heroCtaBuild : text.heroCta} <span aria-hidden="true">→</span>
            </a>
            <a className="landing-secondary" href="#subjects">{text.exploreCta} <span aria-hidden="true">↗</span></a>
          </div>
          <div className="landing-hero-note">
            <p className="arcade-xp" aria-label={text.xpLabel(xp)}><span aria-hidden="true">★</span> {text.xp(xp)}</p>
            <span>{text.heroNote}</span>
            <button type="button" className="v3-warmup-trigger" onClick={(event) => { warmupTrigger.current = event.currentTarget; setWarmupOpen(true); setWarmupInput(''); setWarmupMessage('') }}>
              {language === 'bn' ? '⌨ দ্রুত টাইপ চ্যালেঞ্জ' : '⌨ Quick typing warm-up'}
            </button>
          </div>
        </div>
        <div className="landing-hero-art has-mochi" role="group" aria-label={language === 'bn' ? 'মোচি বুলবুলি' : 'Mochi the Bulbul'}>
          <div className="landing-art-orbit" />
          {showMochi3D
            ? <Suspense fallback={<div className="landing-mochi-loading" />}><MochiBulbulScene speaking={saying !== ''} onTap={awardMochiTap} /></Suspense>
            : <div className="landing-mochi-loading" />}
          {saying && <p className="v3-mochi-bubble" role="status">{saying}</p>}
          <button type="button" className="v3-mochi-tap" onClick={awardMochiTap} aria-label={language === 'bn' ? 'মোচিকে টোকা দাও, ৫ XP পাও' : 'Tap Mochi to earn 5 XP'}>
            {language === 'bn' ? (games['math-hero']?.bulbuliMochiTap ? 'মোচি বলল হাই!' : 'মোচিকে টোকা দাও ✨') : (games['math-hero']?.bulbuliMochiTap ? 'Mochi says hi!' : 'Tap Mochi ✨')}
          </button>
          <span className="landing-art-sparkle is-one">✦</span>
          <span className="landing-art-sparkle is-two">✦</span>
        </div>
      </section>

      <SaveProgressBanner language={language} localXp={gamification.totalXp} />

      <SubjectExplorer text={text} language={language} />
      {mode === 'build-create' && <RoboStudioHub playerId={playerId} language={language} />}

      <div id="games" className="arcade-games" role="region" aria-label={text.gamesHeadingFor(filterName)} tabIndex={-1}>
        <CategoryPills category={filter} counts={counts} filters={pills} text={text} language={language} />
        {/* announces the new count when a pill is picked */}
        <p className="visually-hidden" role="status" aria-live="polite">{text.showingGames(count, filterName)}</p>
        {zones.map(({ zone, entries }, index) => (
          <GameZone
            key={zone}
            zone={zone}
            entries={entries}
            last={index === zones.length - 1}
            language={language}
            text={text}
            filter={filter}
            search={search}
          />
        ))}
        {zones.length === 0 && (
          <ul className="game-grid" data-filter={filter}>
            <li className="game-grid-empty">{text.emptyFilter}</li>
            <HatchingTile text={text} />
          </ul>
        )}
      </div>

      {/* Bulbuli Buddies: invite a friend (always optional; nothing is promised for it) */}
      <BuddyInviteCard language={language} />

      {warmupOpen && mode === 'play-learn' && <div className="v3-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setWarmupOpen(false) }}>
        <section ref={warmupDialog} className="v3-warmup-dialog" role="dialog" aria-modal="true" aria-labelledby="v3-warmup-title" lang={language}>
          <button type="button" className="v3-modal-close" onClick={() => setWarmupOpen(false)} aria-label={language === 'bn' ? 'বন্ধ করো' : 'Close'}>×</button>
          <p className="landing-eyebrow">{language === 'bn' ? 'দ্রুত অনুশীলন' : 'QUICK PRACTICE'}</p>
          <h2 id="v3-warmup-title">{language === 'bn' ? 'মোচিকে হ্যালো বলো!' : 'Say hello to Mochi!'}</h2>
          <p>{language === 'bn' ? 'ইংরেজি কিবোর্ডে শব্দটি টাইপ করো:' : 'Type this word on your English keyboard:'}</p>
          <strong className="v3-warmup-word">BULBULI</strong>
          <form onSubmit={submitWarmup}>
            <label className="visually-hidden" htmlFor="v3-warmup-input">{language === 'bn' ? 'শব্দ টাইপ করো' : 'Type the word'}</label>
            <input id="v3-warmup-input" autoFocus autoComplete="off" value={warmupInput} onChange={(event) => setWarmupInput(event.target.value)} />
            <button type="submit">{language === 'bn' ? 'যাচাই করো' : 'Check typing'}</button>
          </form>
          {warmupMessage && <p className="v3-warmup-status" role="status" aria-live="polite">{warmupMessage}</p>}
          {games['sky-typewriter']?.bulbuliWelcomeWarmup && !warmupMessage && <p className="v3-warmup-status">{language === 'bn' ? 'এই অনুশীলনের XP আগে পাওয়া হয়েছে।' : 'You have already earned this warm-up XP.'}</p>}
        </section>
      </div>}
    </>
  )
}

/**
 * The home page: the learning catalogue. The category pills above the grid pick a filter (in the
 * address, ?category=math|shapes|science|language|coding|create, see zone.js); a card with several modes opens
 * the mode picker (?learn=<entry>) and a launcher game opens in a dialog (?play=<id>) over the grid.
 */
export default function ArcadeHome({ playerId, theme, onToggleTheme }) {
  const [language] = useLanguage()
  const text = ARCADE_TEXT[language]
  const [category] = useGameCategory()
  const [mode] = useHomeMode()
  const { gamification, games, saveGameResult } = useGameProgress(playerId)
  const { profile, user, loading: authLoading } = useAuth()
  const { search, state } = useLocation()
  const navigate = useNavigate()
  const gameOpen = Boolean(launchedGameFromSearch(search) || learnEntryFromSearch(search))

  // New guest explorers receive the requested starter balance once, through the existing
  // progress store so it persists locally and follows the normal guest-to-account XP transfer.
  const starterXpGranted = games['roboforge-3d']?.v3StarterXpGranted === true
  useEffect(() => {
    if (authLoading || user || gamification.totalXp !== 0 || starterXpGranted) return
    saveGameResult('roboforge-3d', (previous) => ({ ...previous, v3StarterXpGranted: true }), 1411)
  }, [authLoading, user, gamification.totalXp, starterXpGranted, saveGameResult])

  // Old audience-pill links (before the learning catalogue): /?category=young|logic|arcade open All
  // in the mode those games now live in, then only the old ?category= is dropped from the address
  // (anything else stays, e.g. ?play=neon-velocity keeps its launcher open, and campaign tags).
  useEffect(() => {
    const legacy = legacyModeFromSearch(search)
    if (!legacy) return
    homeModePreference.set(legacy)
    navigate({ search: searchWithoutLegacyCategory(search) }, { replace: true, state })
  }, [search, state, navigate])

  // A shared link to a filter only the other mode has (e.g. /?category=arcade while in Play & Learn)
  // opens that mode. Only when the filter changes: switching modes resets the filter itself.
  useEffect(() => {
    const current = homeModePreference.get()
    const target = modeWithFilter(category ?? 'all', current)
    if (target && target !== current) homeModePreference.set(target)
  }, [category])

  // An invitation link to a mode (/?mode=build-create, see src/buddies/shareLinks.js) opens that
  // mode, then the ?mode= is dropped from the address. Anything that isn't a mode is ignored.
  useEffect(() => {
    if (!new URLSearchParams(search).has('mode')) return
    const requested = requestedHomeMode(search)
    if (requested) homeModePreference.set(requested)
    navigate({ search: searchWithoutMode(search) }, { replace: true })
  }, [search, navigate])

  return (
    <div className="arcade landing-page" data-zone="play" data-mode={mode} data-category={category ?? undefined} lang={language}>
      <ArcadeHeader theme={theme} onToggleTheme={onToggleTheme} xpBadge={formatDigits(profile?.xp ?? gamification.totalXp, language)} />

      {/* Not re-keyed per filter: only the grid animates when a pill is picked, the hero stays put. */}
      <main id="main" className="arcade-main zone-panel is-play">
        <PlayZone language={language} text={text} playerId={playerId} category={category} mode={mode} />
      </main>

      {/* Outside <main>: its entrance animation uses a transform, which would trap a fixed dialog inside it. */}
      <Launcher language={language} text={text} playerId={playerId} category={category} />
      <LearnDialog language={language} text={text} category={category} />

      <footer className="arcade-footer">
        <p>{text.footer}</p>
        <LegalLinks />
      </footer>

      {/* "📲 Install Bulbuli App": phones/tablets only, never over an open game */}
      {!gameOpen && <InstallPwaBanner />}
    </div>
  )
}
