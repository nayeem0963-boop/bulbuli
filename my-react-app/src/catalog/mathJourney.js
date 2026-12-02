import { createContext, useCallback, useEffect, useState } from 'react'
import { COUNTING_LESSON, PLACE_VALUE_LESSON, COMPARISON_LESSON, NUMBER_LINES_LESSON, JOIN_TAKE_LESSON, EXCHANGE_LESSON, MAKE_TEN_LESSON, INVERSE_LESSON, ARRAYS_LESSON, DIVISION_LESSON, REMAINDERS_LESSON, SHAPE_LESSON, SYMMETRY_LESSON, RULER_LESSON, AREA_LESSON, FRACTIONS_LESSON, DECIMALS_LESSON, FRACTION_AMOUNTS_LESSON, CLOCK_LESSON, ELAPSED_LESSON, CHANGE_LESSON, RATIO_LESSON, RATE_LESSON, PERCENT_LESSON, BALANCE_LESSON, CHART_LESSON, LINEAR_LESSON, PARTIAL_DIVISION_LESSON, VOLUME_LESSON, MIXED_FRACTIONS_LESSON, DECIMAL_OPERATIONS_LESSON, PROBABILITY_LESSON } from './lessons/lessonRoutes.js'

export const MathJourneyContext = createContext(null)
export const MATH_PATH = [COUNTING_LESSON, PLACE_VALUE_LESSON, COMPARISON_LESSON, NUMBER_LINES_LESSON, JOIN_TAKE_LESSON, EXCHANGE_LESSON, MAKE_TEN_LESSON, INVERSE_LESSON, ARRAYS_LESSON, DIVISION_LESSON, REMAINDERS_LESSON, SHAPE_LESSON, SYMMETRY_LESSON, RULER_LESSON, AREA_LESSON, FRACTIONS_LESSON, FRACTION_AMOUNTS_LESSON, DECIMALS_LESSON, CLOCK_LESSON, ELAPSED_LESSON, CHANGE_LESSON, RATIO_LESSON, RATE_LESSON, PERCENT_LESSON, BALANCE_LESSON, CHART_LESSON, LINEAR_LESSON, PARTIAL_DIVISION_LESSON, VOLUME_LESSON, MIXED_FRACTIONS_LESSON, DECIMAL_OPERATIONS_LESSON, PROBABILITY_LESSON].map(({ slug }) => slug)
const empty = { last: null, completed: [] }
const supported = (slug) => MATH_PATH.includes(slug)
const keyFor = (id) => `bulbuli.math-journey.v1.${encodeURIComponent(id ?? 'guest')}`

export function nextMathLesson({ last, completed }) {
  if (supported(last) && !completed.includes(last)) return last
  return MATH_PATH.find((slug) => !completed.includes(slug)) ?? last ?? MATH_PATH[0]
}

export function recordMathLesson(journey, slug, completed) {
  if (!supported(slug)) return journey
  const finished = journey.completed.includes(slug)
  if (journey.last === slug && (!completed || finished)) return journey
  return { last: slug, completed: completed && !finished ? [...journey.completed, slug] : journey.completed }
}

const sanitize = (value) => (!value || !Array.isArray(value.completed)
  ? empty
  : { last: supported(value.last) ? value.last : null, completed: [...new Set(value.completed.filter(supported))] })

function readStored(storage, playerId) {
  try {
    return sanitize(JSON.parse(storage?.getItem(keyFor(playerId)) ?? 'null'))
  } catch {
    return empty
  }
}

/** Combine two journeys: every finished lesson from both, and the more recent `last` (the first argument wins). */
export function mergeJourneys(preferred, other) {
  const completed = [...new Set([...preferred.completed, ...other.completed])]
  const last = preferred.last ?? other.last
  return completed.length === preferred.completed.length && last === preferred.last ? preferred : { last, completed }
}

/*
 * Stars are kept on this device (localStorage), so they survive closing the tab.
 * Progress an earlier version kept only for the tab (sessionStorage) is picked up too.
 */
function readJourney(playerId) {
  const win = globalThis.window
  return mergeJourneys(readStored(win?.localStorage, playerId), readStored(win?.sessionStorage, playerId))
}

export function useMathJourney(playerId, enabled) {
  const [snapshot, setSnapshot] = useState(() => ({ playerId, journey: enabled ? readJourney(playerId) : empty }))
  const journey = snapshot.playerId === playerId ? snapshot.journey : enabled ? readJourney(playerId) : empty
  const record = useCallback((slug, completed) => {
    setSnapshot((previous) => {
      const current = previous.playerId === playerId ? previous.journey : readJourney(playerId)
      const updated = recordMathLesson(current, slug, completed)
      if (current === updated && previous.playerId === playerId) return previous
      return { playerId, journey: updated }
    })
  }, [playerId])
  useEffect(() => {
    if (enabled && snapshot.playerId === playerId) saveMathJourney(playerId, snapshot.journey)
  }, [enabled, playerId, snapshot])
  return { journey, record }
}

export function saveMathJourney(playerId, journey) {
  if (!journey.last) return
  try {
    // Merge with what is already stored, so a second open tab never erases lessons finished in this one.
    const merged = mergeJourneys(journey, readStored(globalThis.window?.localStorage, playerId))
    globalThis.window?.localStorage?.setItem(keyFor(playerId), JSON.stringify(merged))
  } catch {
    // In-memory navigation still works when browser storage is disabled.
  }
}

export const mathLessonCount = MATH_PATH.length
