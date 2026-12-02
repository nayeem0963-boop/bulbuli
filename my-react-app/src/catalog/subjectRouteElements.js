import { createElement, lazy, Suspense } from 'react'
import { Route } from 'react-router-dom'
import SubjectPage from './SubjectPage.jsx'
import { SUBJECT_ROUTES } from './subjectRoutes.js'

export { SUBJECT_ROUTES }

export const BRAIN_CHALLENGE_PATH = '/play/brain-challenge'

// The Brain Challenge's page loads the first time someone opens it
const BrainChallengePage = lazy(() => import('../games/brain-challenge/BrainChallengePage.jsx'))

/** The exact route elements shared by the app and route-level render tests. */
export function subjectRouteElements({ theme, onToggleTheme, playerId }) {
  const subjects = SUBJECT_ROUTES.map(({ path, discipline }) => createElement(Route, {
    key: path,
    path,
    element: createElement(SubjectPage, { discipline, theme, onToggleTheme, playerId }),
  }))
  const iqTest = createElement(Route, {
    key: BRAIN_CHALLENGE_PATH,
    path: BRAIN_CHALLENGE_PATH,
    element: createElement(Suspense, { fallback: null }, createElement(BrainChallengePage, { theme, onToggleTheme, playerId })),
  })
  return [...subjects, iqTest]
}
