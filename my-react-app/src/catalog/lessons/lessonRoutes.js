export const COUNTING_LESSON = { unitId: 'number.count-compare', slug: 'counting' }
export const COMPARISON_LESSON = { unitId: COUNTING_LESSON.unitId, slug: 'compare' }
export const NUMBER_LINES_LESSON = { unitIds: [COUNTING_LESSON.unitId, 'algebra.pattern-equation'], slug: 'number-lines' }
export const PLACE_VALUE_LESSON = { unitId: 'number.place-value', slug: 'place-value' }

export const JOIN_TAKE_LESSON = { unitId: 'arithmetic.add-subtract', slug: 'join-take-away' }

export const EXCHANGE_LESSON = { unitId: JOIN_TAKE_LESSON.unitId, slug: 'exchange-a-ten' }

export const MAKE_TEN_LESSON = { unitId: JOIN_TAKE_LESSON.unitId, slug: 'make-a-ten' }

export const INVERSE_LESSON = { unitId: JOIN_TAKE_LESSON.unitId, slug: 'check-with-the-inverse' }

export const ARRAYS_LESSON = { unitId: 'arithmetic.multiply-divide', slug: 'equal-groups' }

export const DIVISION_LESSON = { unitId: ARRAYS_LESSON.unitId, slug: 'share-and-group' }

export const REMAINDERS_LESSON = { unitId: ARRAYS_LESSON.unitId, slug: 'decide-with-remainders' }

export const SHAPE_LESSON = { unitId: 'geometry.shape-properties', slug: 'turn-and-sort-shapes' }

export const SYMMETRY_LESSON = { unitId: SHAPE_LESSON.unitId, slug: 'find-the-mirror-line' }
export const RULER_LESSON = { unitId: 'geometry.measure', slug: 'measure-with-a-ruler' }
export const AREA_LESSON = { unitId: RULER_LESSON.unitId, slug: 'around-or-inside' }

export const FRACTIONS_LESSON = { unitId: 'number.fraction-decimal', slug: 'same-whole-equal-parts' }

export const DECIMALS_LESSON = { unitId: FRACTIONS_LESSON.unitId, slug: 'build-a-decimal' }

export const FRACTION_AMOUNTS_LESSON = { unitId: FRACTIONS_LESSON.unitId, slug: 'fractions-of-different-wholes' }

export const CLOCK_LESSON = { unitId: 'applied.money-time', slug: 'read-the-clock' }

export const ELAPSED_LESSON = { unitId: CLOCK_LESSON.unitId, slug: 'how-long-did-it-take' }
export const CHANGE_LESSON = { unitId: CLOCK_LESSON.unitId, slug: 'make-the-change' }

export const RATIO_LESSON = { unitId: 'applied.proportion', slug: 'keep-the-ratio' }

export const RATE_LESSON = { unitId: RATIO_LESSON.unitId, slug: 'find-the-price-for-one' }

export const PERCENT_LESSON = { unitId: 'applied.proportion', slug: 'percent-off' }

export const BALANCE_LESSON = { unitId: 'algebra.pattern-equation', slug: 'balance-both-sides' }

export const CHART_LESSON = { unitId: 'data.interpret-reason', slug: 'read-the-bar-chart' }

export const LINEAR_LESSON = { unitId: 'algebra.advanced-models', slug: 'from-rule-to-graph' }

export const PARTIAL_DIVISION_LESSON = { unitId: 'arithmetic.multiply-divide', slug: 'divide-in-chunks' }

export const VOLUME_LESSON = { unitId: 'geometry.measure', slug: 'build-volume-in-layers' }

export const MIXED_FRACTIONS_LESSON = { unitId: 'number.fraction-decimal', slug: 'fractions-beyond-one' }

export const DECIMAL_OPERATIONS_LESSON = { unitId: 'number.fraction-decimal', slug: 'add-and-subtract-decimals' }

export const PROBABILITY_LESSON = { unitId: 'data.interpret-reason', slug: 'predict-and-draw' }

export function activeMathLesson(search) {
  const slug = new URLSearchParams(search).get('lesson')
  return [COUNTING_LESSON, PLACE_VALUE_LESSON, COMPARISON_LESSON, NUMBER_LINES_LESSON, JOIN_TAKE_LESSON, EXCHANGE_LESSON, MAKE_TEN_LESSON, INVERSE_LESSON, ARRAYS_LESSON, DIVISION_LESSON, REMAINDERS_LESSON, SHAPE_LESSON, SYMMETRY_LESSON, RULER_LESSON, AREA_LESSON, FRACTIONS_LESSON, FRACTION_AMOUNTS_LESSON, DECIMALS_LESSON, CLOCK_LESSON, ELAPSED_LESSON, CHANGE_LESSON, RATIO_LESSON, RATE_LESSON, PERCENT_LESSON, BALANCE_LESSON, CHART_LESSON, LINEAR_LESSON, PARTIAL_DIVISION_LESSON, VOLUME_LESSON, MIXED_FRACTIONS_LESSON, DECIMAL_OPERATIONS_LESSON, PROBABILITY_LESSON].find((lesson) => lesson.slug === slug)?.slug
}

export const NUMBER_WORLD = 'number-world'

export function activeMathExperience(search) {
  return new URLSearchParams(search).get('practice') === NUMBER_WORLD
    ? NUMBER_WORLD
    : activeMathLesson(search)
}
