// Pro Coder: the Web Basics course (curriculum + question bank). Played by the quiz engine in quiz/engine.js.
import internetAndWeb from './questions/01-internet-and-web.js'
import addresses from './questions/02-addresses.js'
import requestsResponses from './questions/03-requests-responses.js'
import stayingSafe from './questions/04-staying-safe.js'
import howSitesAreBuilt from './questions/05-how-sites-are-built.js'
import smartBrowsing from './questions/06-smart-browsing.js'

/** Levels in course order. `number` matches each question's `level`; `color` is any CSS colour. */
export const levels = [
  { number: 1, name: 'The Internet and the Web', difficulty: 'Beginner', color: '#38bdf8', icon: '🌍' },
  { number: 2, name: 'Addresses', difficulty: 'Beginner', color: '#a78bfa', icon: '📍' },
  { number: 3, name: 'Requests & Responses', difficulty: 'Beginner', color: '#f472b6', icon: '🔄' },
  { number: 4, name: 'Staying Safe', difficulty: 'Intermediate', color: '#fb923c', icon: '🛡️' },
  { number: 5, name: 'How Websites Are Built', difficulty: 'Intermediate', color: '#34d399', icon: '🏗️' },
  { number: 6, name: 'Smart Browsing', difficulty: 'Intermediate', color: '#facc15', icon: '🧭' },
]

export const questions = [...internetAndWeb, ...addresses, ...requestsResponses, ...stayingSafe, ...howSitesAreBuilt, ...smartBrowsing]

const webCourse = {
  id: 'web',
  title: 'Web Basics Course',
  subject: 'Web Basics',
  tagline: 'Find out what really happens when you open a web page, and how to stay safe online.',
  intro:
    'Learn how the web works one short question at a time. Every question has a hint and a mini-lesson, and the timer pauses while you read. Work through six levels, from browsers and servers to URLs, requests, security and how websites are built.',
  levels,
  questions,
  nextStep: 'You have finished the Pro Coder path. Try building a page with HTML, CSS and JavaScript!',
  badges: [
    { min: 90, icon: '🏆', title: 'Web Explorer', color: '#22c55e', desc: 'Outstanding! You understand how the web works and how to stay safe on it.' },
    { min: 70, icon: '🎓', title: 'Web Apprentice', color: '#a78bfa', desc: "Solid foundations. Review the levels below that aren't full yet to level up." },
    { min: 40, icon: '📘', title: 'Web Learner', color: '#38bdf8', desc: 'Good progress! Re-read the lessons for questions you missed and try again.' },
    { min: 0, icon: '🌱', title: 'Web Novice', color: '#f59e0b', desc: "Every expert started here. Open the lessons as you go; that's what they're for." },
  ],
}

export default webCourse
