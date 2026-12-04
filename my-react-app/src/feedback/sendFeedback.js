import { isSupabaseConfigured, supabase } from '../supabaseClient.js'
import { buildFeedbackRecord } from './feedbackForm.js'

/** Adds one row to the feedback table. Resolves to `{ ok: true }` or `{ ok: false, error }`; never throws. */
export async function sendFeedback(form) {
  const built = buildFeedbackRecord({ ...form, userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent })
  if (!built.ok) return built
  if (!isSupabaseConfigured) return { ok: false, error: 'send' }
  try {
    const { error } = await supabase.from('feedback').insert(built.record)
    if (error) {
      console.warn('Feedback was not saved.', error)
      return { ok: false, error: 'send' }
    }
    return { ok: true }
  } catch (error) {
    console.warn('Feedback was not saved.', error)
    return { ok: false, error: 'send' }
  }
}
