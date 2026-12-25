import { test } from 'node:test'
import assert from 'node:assert/strict'
import { COURSES, DEFAULT_COURSE_ID, getCourse } from './index.js'
import { COURSE_CATALOG } from './catalog.js'
import { validateCourse } from './validate.js'
import htmlCourse from './html/index.js'

// Target size of each HTML level (the curriculum in src/courses/README.md).
const HTML_LEVEL_SIZES = { 1: 8, 2: 8, 3: 6, 4: 6, 5: 7, 6: 10, 7: 8, 8: 6, 9: 6, 10: 5 }

test('every registered course passes validation', () => {
  for (const course of Object.values(COURSES)) {
    assert.deepEqual(validateCourse(course), [], `${course.id} has data problems`)
  }
})

test('the HTML course has at least 60 unique questions (70 planned)', () => {
  const { questions } = htmlCourse
  assert.ok(questions.length >= 60, `only ${questions.length} questions`)
  assert.equal(questions.length, 70)
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length, 'question ids are unique')
})

test('the HTML course follows the 10-level curriculum', () => {
  assert.deepEqual(htmlCourse.levels.map((l) => l.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  const sizes = {}
  for (const q of htmlCourse.questions) sizes[q.level] = (sizes[q.level] ?? 0) + 1
  assert.deepEqual(sizes, HTML_LEVEL_SIZES)
})

test('question ids follow html-<level>-<nn> and match their level', () => {
  for (const q of htmlCourse.questions) {
    const match = /^html-(\d+)-(\d{2})$/.exec(q.id)
    assert.ok(match, `${q.id} has the wrong id format`)
    assert.equal(Number(match[1]), q.level, `${q.id} is in level ${q.level}`)
  }
})

test('every correct answer points at a real, non-empty option', () => {
  for (const q of htmlCourse.questions) {
    const answer = q.options[q.correctIndex]
    assert.equal(typeof answer, 'string', `${q.id}`)
    assert.ok(answer.trim().length > 0, `${q.id}`)
  }
})

test('correct answers are spread across A–D, so guessing one letter does not pay off', () => {
  const counts = [0, 0, 0, 0]
  for (const q of htmlCourse.questions) counts[q.correctIndex]++
  const share = counts.map((n) => n / htmlCourse.questions.length)
  for (const s of share) assert.ok(s >= 0.15 && s <= 0.35, `answer-letter spread is lopsided: ${counts}`)
})

test('question and lesson HTML escapes "<" inside code (no raw tags in <code>)', () => {
  // A raw "<tag>" inside <code> would be rendered by the browser instead of shown as text.
  const rawTagInCode = /<code>[^<]*<(?!\/code>)[a-z!/]/i
  for (const q of htmlCourse.questions) {
    for (const field of ['question', 'lesson']) {
      assert.ok(!rawTagInCode.test(q[field]), `${q.id} ${field} has an unescaped tag inside <code>`)
    }
  }
})

test('unknown or missing course ids fall back to the HTML course', () => {
  assert.equal(DEFAULT_COURSE_ID, 'html')
  assert.equal(getCourse('html'), htmlCourse)
  assert.equal(getCourse('nope'), htmlCourse)
  assert.equal(getCourse(undefined), htmlCourse)
})

test('the home-page catalog matches the real course data', () => {
  for (const entry of COURSE_CATALOG) {
    const course = COURSES[entry.id]
    assert.ok(course, `catalog lists unknown course ${entry.id}`)
    assert.equal(entry.questionCount, course.questions.length, `${entry.id} question count`)
    assert.equal(entry.levelCount, course.levels.length, `${entry.id} level count`)
  }
})

test('validateCourse catches broken questions', () => {
  const base = { id: 'h-1', level: 1, topic: 't', question: 'q', hint: 'h', lesson: 'l', options: ['a', 'b', 'c', 'd'], correctIndex: 0 }
  const course = (questions) => ({ id: 'x', title: 'X', levels: [{ number: 1, name: 'L', color: '#fff', icon: '*' }], questions })
  assert.deepEqual(validateCourse(course([base])), [])
  assert.match(validateCourse(course([base, { ...base, question: 'other' }])).join(), /duplicate id/)
  assert.match(validateCourse(course([{ ...base, correctIndex: 4 }])).join(), /correctIndex/)
  assert.match(validateCourse(course([{ ...base, options: ['a', 'b', 'c'] }])).join(), /exactly 4 options/)
  assert.match(validateCourse(course([{ ...base, level: 2 }])).join(), /unknown level/)
  assert.match(validateCourse(course([{ ...base, hint: '' }])).join(), /missing hint/)
  assert.match(validateCourse(course([{ ...base, options: ['a', 'a', 'c', 'd'] }])).join(), /repeated option/)
})

// ---- the other Pro Coder courses (CSS, JavaScript, Python, Git & GitHub, Web Basics) ----
import { withCourseModes } from './courseModes.js'
import { getCatalogEntry } from '../catalog/learningCatalog.js'

const EXTRA = [
  { id: 'css', prefix: 'css', sizes: { 1: 6, 2: 6, 3: 6, 4: 6, 5: 6, 6: 6 } },
  { id: 'javascript', prefix: 'js', sizes: { 1: 6, 2: 6, 3: 6, 4: 6, 5: 6, 6: 6 } },
  { id: 'python', prefix: 'py', sizes: { 1: 6, 2: 6, 3: 6, 4: 6, 5: 6, 6: 6 } },
  {
    id: 'git',
    prefix: 'git',
    sizes: {
      1: 6, 2: 6, 3: 6, 4: 6, 5: 6, 6: 6,
      7: 12, 8: 12, 9: 12, 10: 12, 11: 12, 12: 12,
      13: 15, 14: 15, 15: 12, 16: 12, 17: 12, 18: 15,
      19: 15, 20: 15, 21: 12, 22: 15, 23: 15, 24: 18,
    },
  },
  { id: 'web', prefix: 'web', sizes: { 1: 6, 2: 6, 3: 6, 4: 6, 5: 6, 6: 6 } },
]

for (const { id, prefix, sizes } of EXTRA) {
  test(`the ${id} course follows its curriculum, ids and answer spread`, () => {
    const course = COURSES[id]
    assert.ok(course, `${id} is registered`)
    assert.equal(getCourse(id), course)
    assert.deepEqual(course.levels.map((l) => l.number), Object.keys(sizes).map(Number))
    const counts = {}
    const letters = [0, 0, 0, 0]
    for (const q of course.questions) {
      counts[q.level] = (counts[q.level] ?? 0) + 1
      letters[q.correctIndex] += 1
      const match = new RegExp(`^${prefix}-(\\d+)-(\\d{2})$`).exec(q.id)
      assert.ok(match, `${q.id} has the wrong id format`)
      assert.equal(Number(match[1]), q.level, `${q.id} is in level ${q.level}`)
      for (const field of ['question', 'lesson']) {
        assert.ok(!/<code>[^<]*<(?!\/code>)[a-z!/]/i.test(q[field]), `${q.id} ${field} has an unescaped tag inside <code>`)
      }
    }
    assert.deepEqual(counts, sizes)
    for (const n of letters) assert.ok(n / course.questions.length >= 0.15 && n / course.questions.length <= 0.35, `answer-letter spread is lopsided: ${letters}`)
    assert.ok(course.nextStep, 'the results page says what comes next')
    assert.equal(course.badges.at(-1).min, 0)
  })
}

test('the expanded Git curriculum preserves its original questions and totals 279', () => {
  const gitCourse = COURSES.git
  assert.equal(gitCourse.questions.length, 279)
  assert.deepEqual(gitCourse.levels.slice(0, 6).map((level) => level.number), [1, 2, 3, 4, 5, 6])
  assert.equal(gitCourse.questions.filter((question) => question.level <= 6).length, 36)
  assert.deepEqual(gitCourse.levels.slice(6).map((level) => level.number), Array.from({ length: 18 }, (_, index) => index + 7))
  assert.deepEqual(
    gitCourse.roadmapGroups.flatMap((group) => gitCourse.levels
      .filter((level) => level.number >= group.firstLevel && level.number <= group.lastLevel)
      .map((level) => level.number)),
    gitCourse.levels.map((level) => level.number),
  )
})

test('the Pro Coder card offers one mode per course, in catalogue order', () => {
  const entry = withCourseModes(getCatalogEntry('pro-coder'))
  assert.deepEqual(entry.modes.map((mode) => mode.id), COURSE_CATALOG.map((course) => course.id))
  assert.deepEqual(entry.modes.map((mode) => mode.href), COURSE_CATALOG.map((course) => course.href))
  for (const mode of entry.modes) assert.ok(mode.title.en && mode.title.bn && mode.learn.en && mode.learn.bn, mode.id)
  // other cards are untouched, and the stored catalogue entry itself is not changed
  assert.equal(withCourseModes(getCatalogEntry('math-master')), getCatalogEntry('math-master'))
  assert.equal(getCatalogEntry('pro-coder').modes.length, 1)
})

test('the on-demand loader knows every registered course and returns the same data', async () => {
  const { LOADABLE_COURSE_IDS, loadCourse } = await import('./loader.js')
  assert.deepEqual([...LOADABLE_COURSE_IDS].sort(), Object.keys(COURSES).sort())
  for (const id of LOADABLE_COURSE_IDS) assert.equal(await loadCourse(id), COURSES[id])
  assert.equal(await loadCourse('nope'), COURSES.html)
  assert.equal(await loadCourse(undefined), COURSES.html)
  assert.equal(await loadCourse(null), COURSES.html)
  assert.equal(await loadCourse('constructor'), COURSES.html)
})
