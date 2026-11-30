export const COUNTING_LESSON = { unitId: 'number.count-compare', slug: 'counting' }
export const PLACE_VALUE_LESSON = { unitId: 'number.place-value', slug: 'place-value' }

export function activeMathLesson(search) {
  const slug = new URLSearchParams(search).get('lesson')
  return [COUNTING_LESSON, PLACE_VALUE_LESSON].find((lesson) => lesson.slug === slug)?.slug
}
