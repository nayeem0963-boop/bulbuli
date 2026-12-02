import { createElement } from 'react'
import { Route } from 'react-router-dom'
import SubjectPage from './SubjectPage.jsx'
import { SUBJECT_ROUTES } from './subjectRoutes.js'

export { SUBJECT_ROUTES }

/** The exact route elements shared by the app and route-level render tests. */
export function subjectRouteElements({ theme, onToggleTheme, playerId }) {
  return SUBJECT_ROUTES.map(({ path, discipline }) => createElement(Route, {
    key: path,
    path,
    element: createElement(SubjectPage, { discipline, theme, onToggleTheme, playerId }),
  }))
}
