/**
 * Gated World Explorer learning entry. The active registry route is explore-only.jsx while the
 * U1–U7 policy and required content approvals remain unresolved. Keep this learning implementation
 * intact for a separately authorized future release.
 *
 * - Guests (playerId 'guest') get the live adapter's local-only practice behaviour: progress is
 *   saved on the device and no XP is ever sent to a server.
 * - Signed-in players get an account adapter; sealed, verified rounds are handed to award_xp()
 *   through ./liveServer.js, idempotently by event id.
 * - Only content that passed the release gate (accuracy + Bangla approval by named reviewers) is
 *   shown. Until reviewers are recorded in src/learning/reviewers.js no expedition is playable and
 *   the menu shows "coming soon" cards. Nothing is bypassed here.
 *
 * The preview and review adapters and the test fixture policy are never imported by this file.
 */
import { useEffect, useMemo, useState } from 'react'
import WorldExplorerGame from '../world-explorer/index.jsx'
import { AdapterProvider } from '../../learning/adapters/AdapterContext.jsx'
import { createLiveAdapter } from '../../learning/adapters/live.js'
import { APPROVED_PRODUCT_POLICY } from '../../learning/productPolicy.js'
import { WORLD_EXPLORER_ITEMS } from '../../learning/content/world-explorer/index.js'
import { isShippable, shippableOnly } from '../../learning/contentGate.js'
import { REVIEWERS } from '../../learning/reviewers.js'
import { createLiveServer } from './liveServer.js'

const SYNC_INTERVAL_MS = 15000

const ALL_ITEMS = Object.values(WORLD_EXPLORER_ITEMS).flat()
const isReviewed = (item) => isShippable(item, [...REVIEWERS])

function initialDark() {
  try {
    const saved = window.localStorage.getItem('bulbuli.theme')
    if (saved === 'dark' || saved === 'light') return saved === 'dark'
  } catch { /* storage unavailable: fall through */ }
  return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
}

export default function WorldExplorerLive({ playerId, language }) {
  const [dark, setDark] = useState(initialDark)
  const items = useMemo(() => shippableOnly(ALL_ITEMS, [...REVIEWERS]), [])
  const adapter = useMemo(
    () => createLiveAdapter({
      policy: APPROVED_PRODUCT_POLICY,
      server: createLiveServer({ getUserId: () => playerId }),
    }),
    [playerId],
  )

  // Hand sealed rounds to the server soon after they are earned, when back online, and on leaving.
  useEffect(() => {
    const sync = () => { adapter.syncNow().catch(() => {}) }
    sync()
    const timer = window.setInterval(sync, SYNC_INTERVAL_MS)
    const onVisible = () => { if (document.visibilityState === 'visible') sync() }
    window.addEventListener('online', sync)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('online', sync)
      document.removeEventListener('visibilitychange', onVisible)
      sync()
    }
  }, [adapter])

  return (
    <AdapterProvider adapter={adapter}>
      <WorldExplorerGame
        language={language === 'bn' ? 'bn' : 'en'}
        items={items}
        isReviewed={isReviewed}
        dark={dark}
        onToggleDark={() => setDark((value) => !value)}
      />
    </AdapterProvider>
  )
}
