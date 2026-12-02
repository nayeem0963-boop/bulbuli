import { createElement, lazy, Suspense } from 'react'
import { Route } from 'react-router-dom'
import SubjectPage from './SubjectPage.jsx'
import { SUBJECT_ROUTES } from './subjectRoutes.js'

export { SUBJECT_ROUTES }

export const IQ_TEST_PATH = '/play/iq-test'

// The IQ Test's page loads the first time someone opens it
const IqTestPage = lazy(() => import('../games/iq-test/IqTestPage.jsx'))

/** The exact route elements shared by the app and route-level render tests. */
export function subjectRouteElements({ theme, onToggleTheme, playerId }) {
  const subjects = SUBJECT_ROUTES.map(({ path, discipline }) => createElement(Route, {
    key: path,
    path,
    element: createElement(SubjectPage, { discipline, theme, onToggleTheme, playerId }),
  }))
  const iqTest = createElement(Route, {
    key: IQ_TEST_PATH,
    path: IQ_TEST_PATH,
    element: createElement(Suspense, { fallback: null }, createElement(IqTestPage, { theme, onToggleTheme, playerId })),
  })
  return [...subjects, iqTest]
}
