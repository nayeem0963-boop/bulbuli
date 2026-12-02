/* =========================================================
   PRO CODER QUIZ: START
   Loads only the course named by ?course=<id> (HTML if missing or unknown), then the engine.
   Each course is its own file, so a visit downloads one course, not all of them.
   ========================================================= */
import { loadCourse } from '../src/courses/loader.js'
import { current } from './currentCourse.js'

loadCourse(new URLSearchParams(window.location.search).get('course'))
  .then((course) => {
    current.course = course
    return import('./engine.js')
  })
  .catch((error) => {
    console.error('The quiz could not start.', error)
    document.title = 'Pro Coder | Bulbuli'
    const note = document.createElement('p')
    note.setAttribute('role', 'alert')
    note.style.cssText = 'font:16px system-ui;padding:2rem;text-align:center'
    note.textContent = 'The quiz could not load. Check your connection and refresh the page.'
    document.body.prepend(note)
  })
