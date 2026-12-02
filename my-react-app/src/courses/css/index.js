// Pro Coder: the CSS course (curriculum + question bank). Played by the quiz engine in quiz/engine.js.
import basics from './questions/01-basics.js'
import selectors from './questions/02-selectors.js'
import coloursText from './questions/03-colours-text.js'
import boxModel from './questions/04-box-model.js'
import layout from './questions/05-layout.js'
import responsive from './questions/06-responsive.js'

/** Levels in course order. `number` matches each question's `level`; `color` is any CSS colour. */
export const levels = [
  { number: 1, name: 'CSS Basics', difficulty: 'Beginner', color: '#38bdf8', icon: '🎨' },
  { number: 2, name: 'Selectors', difficulty: 'Beginner', color: '#a78bfa', icon: '🎯' },
  { number: 3, name: 'Colours & Text', difficulty: 'Beginner', color: '#f472b6', icon: '🖍️' },
  { number: 4, name: 'The Box Model', difficulty: 'Intermediate', color: '#fb923c', icon: '📦' },
  { number: 5, name: 'Layout', difficulty: 'Intermediate', color: '#34d399', icon: '🧱' },
  { number: 6, name: 'Responsive & Practical CSS', difficulty: 'Intermediate', color: '#facc15', icon: '📱' },
]

export const questions = [...basics, ...selectors, ...coloursText, ...boxModel, ...layout, ...responsive]

const cssCourse = {
  id: 'css',
  title: 'CSS Course',
  subject: 'CSS',
  tagline: 'Make the web look good: colour, text, spacing and layout.',
  intro:
    'Learn CSS one short question at a time. Every question has a hint and a mini-lesson, and the timer pauses while you read. ' +
    'Work through six levels, from your first rule to the box model, flexbox and pages that fit any screen.',
  levels,
  questions,
  nextStep: 'Next on Pro Coder: the JavaScript course.',
  badges: [
    { min: 90, icon: '🏆', title: 'CSS Stylist', color: '#22c55e', desc: "Outstanding! You can style real pages. JavaScript is the next step on your Pro Coder path." },
    { min: 70, icon: '🎓', title: 'CSS Apprentice', color: '#a78bfa', desc: "Solid foundations. Review the levels below that aren't full yet to level up." },
    { min: 40, icon: '📘', title: 'CSS Learner', color: '#38bdf8', desc: 'Good progress! Re-read the lessons for questions you missed and try again.' },
    { min: 0, icon: '🌱', title: 'CSS Novice', color: '#f59e0b', desc: "Every designer started here. Open the lessons as you go; that's what they're for." },
  ],
}

export default cssCourse
