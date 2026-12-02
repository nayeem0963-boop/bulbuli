// Pro Coder: the Git course (curriculum + question bank). Played by the quiz engine in quiz/engine.js.
import versionControl from './questions/01-version-control.js'
import firstRepository from './questions/02-first-repository.js'
import branches from './questions/03-branches.js'
import githubRemotes from './questions/04-github-remotes.js'
import teamwork from './questions/05-teamwork.js'
import goodHabits from './questions/06-good-habits.js'

/** Levels in course order. `number` matches each question's `level`; `color` is any CSS colour. */
export const levels = [
  { number: 1, name: 'Version Control Basics', difficulty: 'Beginner', color: '#38bdf8', icon: '🗂️' },
  { number: 2, name: 'Your First Repository', difficulty: 'Beginner', color: '#a78bfa', icon: '📝' },
  { number: 3, name: 'Branches', difficulty: 'Beginner', color: '#f472b6', icon: '🌿' },
  { number: 4, name: 'GitHub & Remotes', difficulty: 'Intermediate', color: '#fb923c', icon: '☁️' },
  { number: 5, name: 'Pull Requests & Teamwork', difficulty: 'Intermediate', color: '#34d399', icon: '🤝' },
  { number: 6, name: 'Good Habits', difficulty: 'Intermediate', color: '#facc15', icon: '✅' },
]

export const questions = [...versionControl, ...firstRepository, ...branches, ...githubRemotes, ...teamwork, ...goodHabits]

const gitCourse = {
  id: 'git',
  title: 'Git & GitHub Course',
  subject: 'Git',
  tagline: 'Save your work, try ideas safely and build projects with other people.',
  intro:
    'Learn Git and GitHub one short question at a time. Every question has a hint and a mini-lesson, and the timer pauses while you read. Work through six levels, from your first commit to branches, pull requests and good habits.',
  levels,
  questions,
  nextStep: 'Next on Pro Coder: the Web Basics course.',
  badges: [
    { min: 90, icon: '🏆', title: 'Git Hero', color: '#22c55e', desc: 'Outstanding! You are ready to work on a team project.' },
    { min: 70, icon: '🎓', title: 'Git Apprentice', color: '#a78bfa', desc: "Solid foundations. Review the levels below that aren't full yet to level up." },
    { min: 40, icon: '📘', title: 'Git Learner', color: '#38bdf8', desc: 'Good progress! Re-read the lessons for questions you missed and try again.' },
    { min: 0, icon: '🌱', title: 'Git Novice', color: '#f59e0b', desc: "Every developer started here. Open the lessons as you go; that's what they're for." },
  ],
}

export default gitCourse
