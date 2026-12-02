// Every Pro Coder course the quiz engine (quiz/engine.js) can play, by id: /quiz/?course=<id>.
// To add a course, make src/courses/<id>/index.js in the same shape as html/index.js,
// register it here and in catalog.js. See src/courses/README.md.
import htmlCourse from './html/index.js'
import cssCourse from './css/index.js'
import javascriptCourse from './javascript/index.js'
import pythonCourse from './python/index.js'
import gitCourse from './git/index.js'
import webCourse from './web/index.js'

export const COURSES = {
  [htmlCourse.id]: htmlCourse,
  [cssCourse.id]: cssCourse,
  [javascriptCourse.id]: javascriptCourse,
  [pythonCourse.id]: pythonCourse,
  [gitCourse.id]: gitCourse,
  [webCourse.id]: webCourse,
}

export const DEFAULT_COURSE_ID = htmlCourse.id

/** The course for an id, or the default course if the id is unknown or missing. */
export function getCourse(id) {
  return COURSES[id] ?? COURSES[DEFAULT_COURSE_ID]
}
