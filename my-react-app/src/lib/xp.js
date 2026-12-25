/**
 * Cloud XP for signed-in players.
 *
 *   awardXp(playerId, 'math-hero', 25)
 *
 * - Guests (playerId 'guest') → does nothing and returns false. Their XP stays on
 *   this device through useGameProgress, exactly as before. Games never need
 *   to check who is playing.
 * - Signed-in players → awards for the same game that land within BATCH_MS are
 *   merged (Math Hero gives 5 XP per answer; one request, not twenty), then put in
 *   a small queue in localStorage and sent to the appropriate SQL award function.
 *
 * Every queued award carries its own UUID, and the SQL endpoint ignores a UUID
 * it has already counted, so a request that times out can be retried safely.
 * Awards made offline, or just before the tab closes, are sent the next time
 * the app opens with that player signed in.
 *
 * After each successful save a `bulbuli:xp-awarded` window event carries the new
 * totals; AuthContext listens to it to refresh the player's level everywhere.
 */
import { isSupabaseConfigured, supabase } from '../supabaseClient.js'
import { splitAward } from './levels.js'

export const XP_AWARDED_EVENT = 'bulbuli:xp-awarded'
export const KEY_QUEST_ROUND_AWARDED_EVENT = 'bulbuli:key-quest-round-awarded'

const QUEUE_KEY = 'bulbuli.xp-queue.v1'
const GUEST_PROGRESS_KEY = 'bulbuli.tutorial-progress.v1.guest' // see useGameProgress.js
const GUEST_CLAIMED_KEY = 'bulbuli.guest-xp-claimed.v1'
/** Most guest XP carried into an account on first sign-in on a device. */
export const GUEST_CARRYOVER_MAX = 500

const BATCH_MS = 1200
const RETRY_BASE_MS = 2000
const RETRY_MAX_MS = 60000
const GAME_ID_RE = /^[a-z0-9-]{1,40}$/
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const LIMITED_CODE = '54000' // the server says: not yet, send it again later
const MISSING_FUNCTION_CODES = new Set(['PGRST202', '42883'])
const INVALID_INPUT_CODE = '22023'

function persistKeyQuestLocalAward(userId, eventId, amount) {
  try {
    const key = `${GUEST_PROGRESS_KEY.slice(0, GUEST_PROGRESS_KEY.lastIndexOf('.') + 1)}${encodeURIComponent(userId)}`
    const progress = JSON.parse(window.localStorage.getItem(key) ?? 'null')
    if (!progress || typeof progress !== 'object' || Array.isArray(progress)) return false
    const games = progress.games && typeof progress.games === 'object' && !Array.isArray(progress.games) ? progress.games : {}
    const record = games['key-quest'] && typeof games['key-quest'] === 'object' && !Array.isArray(games['key-quest']) ? games['key-quest'] : {}
    const receipts = Array.isArray(record.keyQuestXpReceipts) ? record.keyQuestXpReceipts : []
    if (receipts.includes(eventId)) return false
    const totalXp = Number.isSafeInteger(progress.gamification?.totalXp) && progress.gamification.totalXp >= 0
      ? progress.gamification.totalXp : 0
    const updated = {
      ...progress,
      games: { ...games, 'key-quest': { ...record, keyQuestXpReceipts: [...receipts, eventId] } },
      gamification: { ...(progress.gamification ?? {}), totalXp: totalXp + amount },
    }
    window.localStorage.setItem(key, JSON.stringify(updated))
    window.dispatchEvent(new CustomEvent('bulbuli:game-progress', {
      detail: { storageKey: key, progress: updated },
    }))
    return true
  } catch {
    // The signed-in profile remains authoritative if device storage is unavailable.
    return false
  }
}

/** True for a Supabase user id; false for 'guest' and anything else. */
export const isAccountId = (id) => typeof id === 'string' && UUID_RE.test(id)

const newId = () => (globalThis.crypto?.randomUUID
  ? globalThis.crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  }))

export const createXpEventId = () => newId()

/* ---------- the persisted queue ---------- */
let memoryQueue = [] // used only if localStorage is unavailable

function readQueue() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(QUEUE_KEY) ?? '[]')
    const validSaved = Array.isArray(saved) ? saved.filter(isQueueItem) : []
    const items = new Map(validSaved.map((item) => [item.id, item]))
    for (const item of memoryQueue) if (isQueueItem(item) && !items.has(item.id)) items.set(item.id, item)
    return [...items.values()]
  } catch {
    return memoryQueue.filter(isQueueItem)
  }
}

function isKeyQuestRoundItem(item) {
  const durations = item?.mode === 'speed' ? [60, 180, 300, 600, 900, 1800] : [60]
  return item?.kind === 'key-quest-round' && item.gameId === 'key-quest' && UUID_RE.test(item.id ?? '')
    && isAccountId(item.userId) && ['speed', 'home', 'words'].includes(item.mode)
    && durations.includes(item.durationSeconds) && Number.isSafeInteger(item.characters)
    && item.characters >= 0 && item.characters <= item.durationSeconds * 25
    && Number.isSafeInteger(item.mistakes) && item.mistakes >= 0 && item.mistakes <= item.durationSeconds * 100
}

function isQueueItem(item) {
  return isKeyQuestRoundItem(item) || (item && item.kind !== 'key-quest-round' && UUID_RE.test(item.id)
    && isAccountId(item.userId) && GAME_ID_RE.test(item.gameId)
    && Number.isSafeInteger(item.amount) && item.amount > 0)
}

function writeQueue(queue) {
  memoryQueue = queue
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(queue))
    return true
  } catch {
    // private mode or storage full: the in-memory copy still gets sent this visit
    return false
  }
}

const removeFromQueue = (id) => writeQueue(readQueue().filter((item) => item.id !== id))

/* ---------- batching ---------- */
const batch = new Map() // `${userId}|${gameId}` → XP not yet queued
let batchTimer = null
let retryTimer = null
let retryDelay = RETRY_BASE_MS
let sending = false

function moveBatchToQueue() {
  if (batch.size === 0) return
  const queue = readQueue()
  for (const [key, amount] of batch) {
    const [userId, gameId] = key.split('|')
    for (const part of splitAward(amount)) {
      queue.push({ id: newId(), userId, gameId, amount: part, createdAt: new Date().toISOString() })
    }
  }
  batch.clear()
  writeQueue(queue)
}

function scheduleRetry() {
  clearTimeout(retryTimer)
  retryTimer = setTimeout(() => {
    retryTimer = null
    flushXp()
  }, retryDelay)
  retryDelay = Math.min(retryDelay * 2, RETRY_MAX_MS)
}

/**
 * Records XP earned by a signed-in player. Call it when a game or activity ends.
 * Safe to call for guests (returns false and does nothing).
 *
 * @param {string} playerId  Supabase user id, or 'guest'
 * @param {string} gameId    e.g. 'memory-match' (lowercase letters, digits, dashes)
 * @param {number} amount    whole XP earned, > 0
 * @returns {boolean} true if the award will be saved to the player's account
 */
export function awardXp(playerId, gameId, amount) {
  if (!isSupabaseConfigured || !isAccountId(playerId)) return false
  if (!GAME_ID_RE.test(gameId) || !Number.isSafeInteger(amount) || amount <= 0) return false

  const key = `${playerId}|${gameId}`
  batch.set(key, (batch.get(key) ?? 0) + amount)
  clearTimeout(batchTimer)
  batchTimer = setTimeout(flushXp, BATCH_MS)
  return true
}

/** Durable, idempotent Key Quest round submission; the server computes stars and caps Speed bonus XP. */
export function awardKeyQuestRound(playerId, round) {
  if (!isSupabaseConfigured || !isAccountId(playerId)) return false
  const item = {
    kind: 'key-quest-round', id: round?.eventId, userId: playerId, gameId: 'key-quest',
    mode: round?.mode, durationSeconds: round?.durationSeconds,
    characters: round?.characters, mistakes: round?.mistakes,
  }
  if (!isKeyQuestRoundItem(item)) return false
  const queue = readQueue()
  const existing = queue.find((queued) => queued.id === item.id)
  if (existing) return isKeyQuestRoundItem(existing) && existing.userId === item.userId
    && existing.mode === item.mode && existing.durationSeconds === item.durationSeconds
    && existing.characters === item.characters && existing.mistakes === item.mistakes
  if (!writeQueue([...queue, item])) return false
  flushXp()
  return true
}

/** Sends everything waiting for the signed-in player now. Never throws. */
export async function flushXp() {
  clearTimeout(batchTimer)
  batchTimer = null
  moveBatchToQueue()
  if (!isSupabaseConfigured || sending) return
  sending = true

  try {
    const { data: { session } } = await supabase.auth.getSession()
    const userId = session?.user?.id
    if (!userId) return // kept for when this player signs in again

    // Key Quest rounds and other awards are limited separately; a refused kind waits, the other still goes
    const waiting = new Set()
    for (;;) {
      // re-read every time: awards made mid-flush join this same loop
      const item = readQueue().find((queued) => queued.userId === userId && !waiting.has(queued.kind === 'key-quest-round'))
      if (!item) break

      const isKeyQuestRound = item.kind === 'key-quest-round'
      const { data, error } = isKeyQuestRound
        ? await supabase.rpc('award_key_quest_round', {
          p_event_id: item.id,
          p_mode: item.mode,
          p_duration_seconds: item.durationSeconds,
          p_correct_characters: item.characters,
          p_mistakes: item.mistakes,
        })
        : await supabase.rpc('award_xp', {
          p_game_id: item.gameId,
          p_amount: item.amount,
          p_event_id: item.id,
        })

      if (error) {
        if (error.code === LIMITED_CODE) {
          waiting.add(isKeyQuestRound)
          continue
        }
        if (error.code === INVALID_INPUT_CODE) {
          console.warn('[xp] award rejected by the server, dropping it', item, error.message)
          if (isKeyQuestRound) window.dispatchEvent(new CustomEvent(KEY_QUEST_ROUND_AWARDED_EVENT, { detail: { userId, eventId: item.id, rejected: true } }))
          removeFromQueue(item.id)
          continue
        }
        if (MISSING_FUNCTION_CODES.has(error.code)) {
          console.warn(`[xp] ${isKeyQuestRound ? 'award_key_quest_round()' : 'award_xp()'} not found. Run the Supabase migrations. Awards are kept and will be sent later.`)
        }
        throw error
      }

      const row = Array.isArray(data) ? data[0] : data
      if (!row) throw new Error('XP award RPC returned no result.')
      let localApplied = false
      if (isKeyQuestRound) {
        localApplied = persistKeyQuestLocalAward(userId, item.id, row.total_xp_awarded)
        window.dispatchEvent(new CustomEvent(KEY_QUEST_ROUND_AWARDED_EVENT, {
          detail: {
            userId, eventId: item.id,
            characterXp: row.character_xp_awarded,
            starBonusXp: row.star_bonus_xp_awarded,
            awarded: row.total_xp_awarded,
            xp: row.new_xp,
            level: row.new_level,
            activitiesCompleted: row.new_activities_completed,
            duplicate: row.duplicate,
            localApplied,
          },
        }))
      }
      removeFromQueue(item.id)
      if (row) {
        window.dispatchEvent(new CustomEvent(XP_AWARDED_EVENT, {
          detail: {
            userId,
            gameId: item.gameId,
            awarded: isKeyQuestRound ? row.total_xp_awarded : row.awarded,
            xp: row.new_xp,
            level: row.new_level,
            activitiesCompleted: row.new_activities_completed,
          },
        }))
      }
    }
    if (waiting.size) scheduleRetry()
    else retryDelay = RETRY_BASE_MS
  } catch (error) {
    console.warn('[xp] could not save XP yet, will retry', error)
    scheduleRetry()
  } finally {
    sending = false
  }
}

/**
 * The first time someone signs in on this device, carry the XP they earned as a
 * guest into their account (up to GUEST_CARRYOVER_MAX), so "sign in to keep your
 * stars" is true. Each guest XP point is offered to an account only once.
 * @returns {number} XP queued for the account
 */
export function claimGuestXp(userId) {
  if (!isSupabaseConfigured || !isAccountId(userId)) return 0
  try {
    const guest = JSON.parse(window.localStorage.getItem(GUEST_PROGRESS_KEY) ?? 'null')
    const guestTotal = Number(guest?.gamification?.totalXp) || 0
    const claimed = Number(window.localStorage.getItem(GUEST_CLAIMED_KEY)) || 0
    const unclaimed = Math.floor(guestTotal - claimed)
    if (unclaimed <= 0) return 0

    window.localStorage.setItem(GUEST_CLAIMED_KEY, String(guestTotal))
    const amount = Math.min(unclaimed, GUEST_CARRYOVER_MAX)
    awardXp(userId, 'guest-play', amount)
    flushXp()
    return amount
  } catch (error) {
    console.warn('[xp] could not read guest XP', error)
    return 0
  }
}

// Save before the page goes away; anything that doesn't make it stays queued.
if (typeof window !== 'undefined') {
  const onHide = () => {
    if (document.visibilityState === 'hidden') flushXp()
  }
  document.addEventListener('visibilitychange', onHide)
  window.addEventListener('pagehide', onHide)
  window.addEventListener('online', () => flushXp())
}
