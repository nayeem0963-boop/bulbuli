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

function readJourney(playerId) {
  try {
    const value = JSON.parse(globalThis.window?.sessionStorage?.getItem(keyFor(playerId)) ?? 'null')
    if (!value || !Array.isArray(value.completed)) return empty
    return { last: supported(value.last) ? value.last : null, completed: [...new Set(value.completed.filter(supported))] }
  } catch {
    return empty
  }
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
    globalThis.window?.sessionStorage?.setItem(keyFor(playerId), JSON.stringify(journey))
  } catch {
    // In-memory navigation still works when browser storage is disabled.
  }
}

export const mathLessonCount = MATH_PATH.length
