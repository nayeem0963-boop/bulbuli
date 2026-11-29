/**
 * The gated learning server contract for the live learning adapter (see src/learning/adapters/core.js
 * syncPending). It lives outside src/learning/ and src/games/world-explorer/ on purpose: those
 * folders must never reach Supabase (isolation tests I3/I4). This is the ONLY place World Explorer
 * XP reaches the server, and it uses the existing award_xp() function, so there is one XP system.
 *
 * Safety:
 *   - never submits for a different account than the current Supabase session
 *   - award_xp() is idempotent on the event id (a replay returns awarded: 0), so a retry never
 *     doubles XP; the server validates the game id format and the amount range
 *   - only the adapter's sealed, verified rounds are ever submitted (the guest adapter has no
 *     server at all), so nothing is awarded for incomplete work
 */
import { isSupabaseConfigured, supabase } from '../../supabaseClient.js'
import { XP_AWARDED_EVENT } from '../../lib/xp.js'

const INVALID_INPUT_CODE = '22023'

/** `getUserId` returns the id of the current signed-in user, or null. Synchronous by contract. */
export function createLiveServer({ getUserId }) {
  return {
    getSessionUserId: () => getUserId() ?? null,

    async submit({ eventId, userId, gameId, amount }) {
      if (!isSupabaseConfigured) return { kind: 'network-error', message: 'not-configured' }
      try {
        const { data: sessionData } = await supabase.auth.getSession()
        if (!sessionData?.session || sessionData.session.user.id !== userId) {
          return { kind: 'network-error', message: 'session-mismatch' }
        }
        const { data, error } = await supabase.rpc('award_xp', { p_game_id: gameId, p_amount: amount, p_event_id: eventId })
        if (error) {
          if (error.code === INVALID_INPUT_CODE) return { kind: 'invalid', code: error.code }
          return { kind: 'network-error', message: error.message ?? String(error.code ?? 'error') }
        }
        const row = Array.isArray(data) ? data[0] : data
        const awarded = Number(row?.awarded ?? 0)
        if (awarded > 0 && typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(XP_AWARDED_EVENT, {
            detail: {
              userId,
              gameId,
              awarded,
              xp: row.new_xp,
              level: row.new_level,
              activitiesCompleted: row.new_activities_completed,
            },
          }))
        }
        return { kind: 'awarded', awarded }
      } catch (error) {
        return { kind: 'network-error', message: String(error?.message ?? error) }
      }
    },

    /** RLS lets a player read only their own xp_events rows, so "owned" proves the event is theirs. */
    async checkOwnership({ eventId }) {
      if (!isSupabaseConfigured) return { kind: 'unavailable', message: 'not-configured' }
      try {
        const { data, error } = await supabase.from('xp_events').select('id').eq('id', eventId).maybeSingle()
        if (error) return { kind: 'unavailable', message: error.message ?? 'error' }
        return data ? { kind: 'owned' } : { kind: 'not-visible' }
      } catch (error) {
        return { kind: 'unavailable', message: String(error?.message ?? error) }
      }
    },
  }
}
