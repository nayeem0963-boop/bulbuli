// Pro Coder: the Python course (curriculum + question bank). Played by the quiz engine in quiz/engine.js.
import firstSteps from './questions/01-first-steps.js'
import numbersText from './questions/02-numbers-text.js'
import decisionsLoops from './questions/03-decisions-loops.js'
import listsDictionaries from './questions/04-lists-dictionaries.js'
import functions from './questions/05-functions.js'
import practical from './questions/06-practical.js'

/** Levels in course order. `number` matches each question's `level`; `color` is any CSS colour. */
export const levels = [
  { number: 1, name: 'First Steps', difficulty: 'Beginner', color: '#38bdf8', icon: '🌱' },
  { number: 2, name: 'Numbers & Text', difficulty: 'Beginner', color: '#a78bfa', icon: '🔢' },
  { number: 3, name: 'Decisions & Loops', difficulty: 'Beginner', color: '#f472b6', icon: '🔁' },
  { number: 4, name: 'Lists & Dictionaries', difficulty: 'Intermediate', color: '#fb923c', icon: '📚' },
  { number: 5, name: 'Functions', difficulty: 'Intermediate', color: '#34d399', icon: '⚙️' },
  { number: 6, name: 'Practical Python', difficulty: 'Intermediate', color: '#facc15', icon: '🛠️' },
]

export const questions = [...firstSteps, ...numbersText, ...decisionsLoops, ...listsDictionaries, ...functions, ...practical]

const pythonCourse = {
  id: 'python',
  title: 'Python Course',
  subject: 'Python',
  tagline: 'Learn the language behind games, data and robots, one small step at a time.',
  intro:
    'Learn Python one short question at a time. Every question has a hint and a mini-lesson, and the timer pauses while you read. Work through six levels, from your first print() to loops, lists, functions and handling errors.',
  levels,
  questions,
  nextStep: 'Next on Pro Coder: the Git & GitHub course.',
  badges: [
    { min: 90, icon: '🏆', title: 'Python Pro', color: '#22c55e', desc: 'Outstanding! You can write real Python programs.' },
    { min: 70, icon: '🎓', title: 'Python Apprentice', color: '#a78bfa', desc: "Solid foundations. Review the levels below that aren't full yet to level up." },
    { min: 40, icon: '📘', title: 'Python Learner', color: '#38bdf8', desc: 'Good progress! Re-read the lessons for questions you missed and try again.' },
    { min: 0, icon: '🌱', title: 'Python Novice', color: '#f59e0b', desc: "Every programmer started here. Open the lessons as you go; that's what they're for." },
  ],
}

export default pythonCourse
