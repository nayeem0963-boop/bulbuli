/**
 * Pure rules for the site-wide feedback widget and the admin dashboard (no React; tested in feedbackForm.test.js).
 * The stored category is always the English label, whatever language the form is shown in.
 */
export const FEEDBACK_TYPES = ['General', 'Bug Report', 'Feature Suggestion']
export const MAX_NAME = 40
export const MAX_MESSAGE = 1000
export const MAX_USER_AGENT = 300
export const DEFAULT_NAME = 'Anonymous'

/**
 * Turns the form into the row to insert, or says what is wrong.
 * Returns `{ ok: true, record }` or `{ ok: false, error: 'rating' | 'message' | 'type' }`.
 */
export function buildFeedbackRecord({ name = '', rating = 0, type = 'General', message = '', userAgent = '' } = {}) {
  const stars = Number(rating)
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return { ok: false, error: 'rating' }
  if (!FEEDBACK_TYPES.includes(type)) return { ok: false, error: 'type' }
  const text = String(message).trim()
  if (!text) return { ok: false, error: 'message' }
  return {
    ok: true,
    record: {
      user_name: String(name).trim().slice(0, MAX_NAME) || DEFAULT_NAME,
      rating: stars,
      feedback_type: type,
      message: text.slice(0, MAX_MESSAGE),
      user_agent: String(userAgent ?? '').slice(0, MAX_USER_AGENT) || null,
    },
  }
}

/** Total, average rating (1 decimal) and how many of each star, for the admin dashboard. Ignores malformed rows. */
export function feedbackStats(rows) {
  const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  let total = 0
  let sum = 0
  for (const row of Array.isArray(rows) ? rows : []) {
    const rating = Number(row?.rating)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) continue
    breakdown[rating] += 1
    total += 1
    sum += rating
  }
  return { total, average: total ? Math.round((sum / total) * 10) / 10 : 0, breakdown }
}
