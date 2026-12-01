// Pro Coder: the JavaScript course (curriculum + question bank). Played by the quiz engine in quiz/engine.js.
import firstSteps from './questions/01-first-steps.js'
import valuesOperators from './questions/02-values-operators.js'
import controlFlow from './questions/03-control-flow.js'
import functions from './questions/04-functions.js'
import arraysObjects from './questions/05-arrays-objects.js'
import browser from './questions/06-browser.js'

/** Levels in course order. `number` matches each question's `level`; `color` is any CSS colour. */
export const levels = [
  { number: 1, name: 'First Steps', difficulty: 'Beginner', color: '#38bdf8', icon: '🚀' },
  { number: 2, name: 'Values & Operators', difficulty: 'Beginner', color: '#a78bfa', icon: '🔢' },
  { number: 3, name: 'Control Flow', difficulty: 'Beginner', color: '#f472b6', icon: '🔀' },
  { number: 4, name: 'Functions', difficulty: 'Intermediate', color: '#fb923c', icon: '⚙️' },
  { number: 5, name: 'Arrays & Objects', difficulty: 'Intermediate', color: '#34d399', icon: '🗂️' },
  { number: 6, name: 'JavaScript in the Browser', difficulty: 'Intermediate', color: '#facc15', icon: '🖱️' },
]

export const questions = [...firstSteps, ...valuesOperators, ...controlFlow, ...functions, ...arraysObjects, ...browser]

const javascriptCourse = {
  id: 'javascript',
  title: 'JavaScript Course',
  subject: 'JavaScript',
  tagline: 'Make pages come alive: variables, decisions, functions and the browser.',
  intro:
    'Learn JavaScript one short question at a time. Every question has a hint and a mini-lesson, and the timer pauses while you read. ' +
    'Work through six levels, from your first console.log to loops, functions, arrays and reacting to clicks.',
  levels,
  questions,
  nextStep: 'You have finished the Pro Coder path: HTML, CSS and JavaScript. Try building a page with all three!',
  badges: [
    { min: 90, icon: '🏆', title: 'JavaScript Hero', color: '#22c55e', desc: "Outstanding! You are ready to add real behaviour to your pages." },
    { min: 70, icon: '🎓', title: 'JavaScript Apprentice', color: '#a78bfa', desc: "Solid foundations. Review the levels below that aren't full yet to level up." },
    { min: 40, icon: '📘', title: 'JavaScript Learner', color: '#38bdf8', desc: 'Good progress! Re-read the lessons for questions you missed and try again.' },
    { min: 0, icon: '🌱', title: 'JavaScript Novice', color: '#f59e0b', desc: "Every programmer started here. Open the lessons as you go; that's what they're for." },
  ],
}

export default javascriptCourse
