/**
 * Bulbuli's own, first-party game events. No ad IDs, no third-party tracker, no visitor or device id.
 *
 *   trackEvent('game_started', { game_id: 'math-hero' })
 *
 * - Events are batched and written to the `game_events` table in Supabase
 *   (see supabase/migrations/20261026000000_favorites_feedback_events.sql).
 * - They are sent with the public key only, never with the player's session, so the
 *   table's user_id default (auth.uid()) stays empty for signed-in players too.
 *   The host still sees the request itself (IP address, browser details).
 * - Nothing is sent when the browser asks not to be tracked (Global Privacy Control / Do Not Track).
 * - MAX_PER_VISIT only stops a runaway loop in this app. It is not a server rate limit.
 * - Analytics must never break a game: nothing here throws, and a failed send
 *   is simply dropped.
 * - Turn it off with VITE_ANALYTICS=off (e.g. in .env.local while developing).
 * - In development every event is also printed as "[analytics] …".
 */
import { isSupabaseConfigured } from '../supabaseClient.js'
import { EVENT_NAMES } from './events.js'

const env = import.meta.env ?? {} // undefined under `node --test`
const isDev = Boolean(env.DEV)
const enabled = env.VITE_ANALYTICS !== 'off'

const FLUSH_MS = 4000
const MAX_BATCH = 25
const MAX_QUEUE = 200
export const MAX_PER_VISIT = 300
const GAME_ID_RE = /^[a-z0-9-]{1,40}$/

let queue = []
let timer = null
let accepted = 0
const sinks = new Set()

/** Extra local listeners (tests). Returns an unsubscribe function. */
export function addAnalyticsSink(fn) {
  sinks.add(fn)
  return () => sinks.delete(fn)
}

// Flat, small, JSON-safe params only. Arrays of short strings are allowed (feedback tags).
export function sanitizeParams(params = {}) {
  const out = {}
  for (const [key, value] of Object.entries(params)) {
    if (!/^[a-z_]{1,32}$/.test(key) || value === undefined || value === null) continue
    if (typeof value === 'number') { if (Number.isFinite(value)) out[key] = value }
    else if (typeof value === 'boolean') out[key] = value
    else if (typeof value === 'string') out[key] = value.slice(0, 60)
    else if (Array.isArray(value)) out[key] = value.filter((v) => typeof v === 'string').slice(0, 8).map((v) => v.slice(0, 30))
  }
  return out
}

export function optedOut(nav = globalThis.navigator) {
  return nav?.globalPrivacyControl === true || nav?.doNotTrack === '1'
}

/** The insert request. The public key is the only credential: no account id can be attached. */
export function eventsRequest(rows, url, key) {
  return [`${url.replace(/\/$/, '')}/rest/v1/game_events`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(rows),
    credentials: 'omit',
    keepalive: true,
  }]
}

async function flush() {
  timer = null
  if (!queue.length || !isSupabaseConfigured) { queue = []; return }
  const batch = queue.splice(0, MAX_BATCH)
  try {
    const response = await fetch(...eventsRequest(batch, env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY))
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  } catch (error) {
    if (isDev) console.warn('[analytics] could not send events (dropped).', error)
  }
  if (queue.length) schedule()
}

function schedule() {
  if (!timer) timer = setTimeout(flush, FLUSH_MS)
}

export function trackEvent(name, params = {}) {
  try {
    if (!enabled || !EVENT_NAMES.has(name) || optedOut() || accepted >= MAX_PER_VISIT) return
    accepted += 1
    const { game_id: gameId, ...rest } = sanitizeParams(params)
    const row = {
      event: name,
      game_id: GAME_ID_RE.test(gameId ?? '') ? gameId : null,
      params: rest,
    }

    if (isDev) console.info(`[analytics] ${name}`, { game_id: row.game_id, ...rest })
    sinks.forEach((sink) => { try { sink(name, row) } catch { /* a sink never breaks the game */ } })

    if (queue.length >= MAX_QUEUE) queue.shift()
    queue.push(row)
    schedule()
  } catch {
    // never let analytics throw into a game
  }
}

// Send what is waiting when the tab is hidden (switching apps on a tablet, closing the tab).
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && queue.length) {
      clearTimeout(timer)
      flush()
    }
  })
}
