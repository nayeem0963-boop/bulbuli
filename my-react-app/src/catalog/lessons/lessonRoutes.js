export const COUNTING_LESSON = { unitId: 'number.count-compare', slug: 'counting' }
export const COMPARISON_LESSON = { unitId: COUNTING_LESSON.unitId, slug: 'compare' }
export const NUMBER_LINES_LESSON = { unitIds: [COUNTING_LESSON.unitId, 'algebra.pattern-equation'], slug: 'number-lines' }
export const PLACE_VALUE_LESSON = { unitId: 'number.place-value', slug: 'place-value' }

export function activeMathLesson(search) {
  const slug = new URLSearchParams(search).get('lesson')
  return [COUNTING_LESSON, PLACE_VALUE_LESSON, COMPARISON_LESSON, NUMBER_LINES_LESSON].find((lesson) => lesson.slug === slug)?.slug
}

export const NUMBER_WORLD = 'number-world'

export function activeMathExperience(search) {
  return new URLSearchParams(search).get('practice') === NUMBER_WORLD
    ? NUMBER_WORLD
    : activeMathLesson(search)
}
