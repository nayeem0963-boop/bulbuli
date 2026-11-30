import { test } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { DISCIPLINE_DESCRIPTIONS, DISCIPLINE_LABELS } from './learningCatalog.js'
import { formatDigits } from '../utils/mathHeroText.js'
import { SUBJECT_GROUPS, totalKeyQuestLessons } from './subjectDashboardData.js'

const expectedSubjects = [
  { path: '/math', id: 'math', count: 4, entries: ['math-hero', 'shape-explorer', 'adventure-run', 'math-master'] },
  { path: '/coding', id: 'coding', count: 3, entries: ['html-architect', 'pro-coder', 'roboforge-3d'] },
  { path: '/typing', id: 'typing', count: 2, entries: ['key-quest', 'sky-typewriter'] },
  { path: '/creative-design', id: 'creative-design', count: 1, entries: ['game-studio'] },
  { path: '/discovery', id: 'discovery', count: 2, entries: ['sky-science-explorer', 'world-explorer'] },
]

test('subject routes render their own localized catalog on direct load and refresh', { timeout: 120000 }, async () => {
  const previousWindow = globalThis.window
  let savedProgress = null
  const storageWrites = []
  globalThis.window = {
    localStorage: {
      getItem: (key) => key === 'bulbuli.tutorial-progress.v1.guest' && savedProgress !== null ? JSON.stringify(savedProgress) : null,
      setItem: (key, value) => storageWrites.push([key, value]),
    },
  }
  const vite = await createServer({
    configFile: resolve(process.cwd(), 'vite.config.js'),
    server: { middlewareMode: true },
    appType: 'custom',
  })

  try {
    const { default: SubjectExplorer } = await vite.ssrLoadModule('/src/arcade/SubjectExplorer.jsx')
    const { ARCADE_TEXT } = await vite.ssrLoadModule('/src/arcade/text.js')
    const { default: SubjectPage } = await vite.ssrLoadModule('/src/catalog/SubjectPage.jsx')
    const { subjectRouteElements, SUBJECT_ROUTES } = await vite.ssrLoadModule('/src/catalog/subjectRouteElements.js')
    const { AuthContext } = await vite.ssrLoadModule('/src/auth/AuthContext.jsx')
    const { FavoritesContext } = await vite.ssrLoadModule('/src/favorites/FavoritesContext.jsx')
    const { languagePreference } = await vite.ssrLoadModule('/src/arcade/preferences.js')
    const router = await vite.ssrLoadModule('/node_modules/react-router-dom/dist/index.mjs')

    const expectedRouteMap = expectedSubjects.map(({ path, id }) => ({ path, discipline: id }))
    assert.deepEqual(SUBJECT_ROUTES, expectedRouteMap, 'the route table keeps each path paired with its discipline')

    const routeElements = subjectRouteElements({ theme: 'light', onToggleTheme: () => {}, playerId: 'guest' })
    const authValue = { isConfigured: false, user: null, profile: null }
    const favoritesValue = { isFavorite: () => false, toggleFavorite: () => false }
    const withProviders = (routerElement) => React.createElement(
      AuthContext.Provider,
      { value: authValue },
      React.createElement(FavoritesContext.Provider, { value: favoritesValue }, routerElement),
    )
    const renderAt = (path, progress = null) => {
      savedProgress = progress
      return renderToStaticMarkup(
      React.createElement(
        router.MemoryRouter,
        { initialEntries: [path] },
        withProviders(React.createElement(router.Routes, null, routeElements)),
      ),
      )
    }

    const home = renderToStaticMarkup(React.createElement(
      router.MemoryRouter,
      null,
      React.createElement(SubjectExplorer, { text: ARCADE_TEXT.en, language: 'en' }),
    ))
    for (const { path } of expectedSubjects.slice(0, 4)) {
      assert.match(home, new RegExp(`href="${path}"`), `homepage card links to ${path}`)
    }
    assert.match(home, /href="\/discovery"/, 'Discovery Corner has its own destination')

    for (const language of ['en', 'bn']) {
      languagePreference.set(language)
      for (const subject of expectedSubjects) {
        const typingFixture = subject.id === 'typing' ? {
          games: { 'key-quest': { plays: 3, bestWpm: 34, lessons: { 'home-0': 2 } } },
          mathHeroProgress: null,
          gamification: { totalXp: 900 },
        } : null
        const markup = renderAt(subject.path, typingFixture)
        const titles = [...markup.matchAll(/<h3>(.*?)<\/h3>/g)].map((match) => match[1])
        const countText = ARCADE_TEXT[language].activityCount(formatDigits(String(subject.count), language))

        assert.match(markup, new RegExp(`data-subject="${subject.id}"`), `${subject.path}: correct route discipline in ${language}`)
        assert.match(markup, new RegExp(`<h1>${DISCIPLINE_LABELS[language][subject.id]}</h1>`), `${subject.path}: localized heading`)
        assert.ok(markup.includes(DISCIPLINE_DESCRIPTIONS[language][subject.id]), `${subject.path}: localized description`)
        assert.ok(markup.includes(countText), `${subject.path}: localized count ${countText}`)
        assert.deepEqual([...markup.matchAll(/data-entry="([^"]+)"/g)].map((match) => match[1]), subject.entries, `${subject.path}: exact primary activity identities`)
        assert.equal(titles.length, subject.count, `${subject.path}: exact rendered card count`)
        assert.match(markup, /subject-learning-start/, `${subject.path}: start/continue learning section is rendered`)
        assert.equal([...markup.matchAll(/data-subject-group="/g)].length > 0, true, `${subject.path}: activities are organized into dashboard sections`)
        for (const group of SUBJECT_GROUPS[subject.id]) {
          assert.ok(markup.includes(ARCADE_TEXT[language].subjectDashboard.group[group.id]), `${subject.path}: localized ${group.id} section heading`)
          const hint = ARCADE_TEXT[language].subjectDashboard.groupHint[group.id]
          if (hint) assert.ok(markup.includes(hint), `${subject.path}: localized ${group.id} section guidance`)
        }
        if (subject.id === 'typing') {
          assert.ok(markup.includes(language === 'en' ? 'Continue Learning' : 'শেখা চালিয়ে যাও'), markup)
          if (language === 'en') {
            assert.match(markup, /1 of \d+ Key Quest lessons completed/)
            assert.match(markup, /best typing speed: 34 WPM/)
          } else {
            assert.ok(markup.includes(`${formatDigits(String(totalKeyQuestLessons()), language)}টির মধ্যে ${formatDigits('1', language)}টি কি কোয়েস্ট পাঠ সম্পন্ন`), markup)
            assert.ok(markup.includes(`কি কোয়েস্টে সর্বোচ্চ টাইপিং গতি: ${formatDigits('34', language)} শব্দ/মিনিট`), markup)
          }
        } else {
          assert.ok(markup.includes(language === 'en' ? 'Start Learning' : 'শেখা শুরু করো'))
        }

        const refreshed = renderAt(subject.path, typingFixture)
        assert.equal(refreshed, markup, `${subject.path}: direct refresh renders the same subject and cards`)
      }
    }

    assert.deepEqual(storageWrites.filter(([key]) => key.includes('tutorial-progress') || key.toLowerCase().includes('xp')), [], 'dashboard renders do not write game progress or XP')

    // Navigate through the shared route elements using one in-memory router instance; this checks
    // the same React Router transition path without requiring a browser DOM or a page reload.
    const spaRouter = router.createMemoryRouter(router.createRoutesFromChildren(routeElements), { initialEntries: ['/math'] })
    for (const subject of [...expectedSubjects, expectedSubjects[0]]) {
      await spaRouter.navigate(subject.path)
      const markup = renderToStaticMarkup(withProviders(
        React.createElement(router.RouterProvider, { router: spaRouter }),
      ))
      assert.equal(spaRouter.state.location.pathname, subject.path)
      assert.match(markup, new RegExp(`data-subject="${subject.id}"`), `SPA navigation to ${subject.path} updates its discipline`)
      assert.deepEqual([...markup.matchAll(/data-entry="([^"]+)"/g)].map((match) => match[1]), subject.entries, `SPA navigation to ${subject.path} replaces stale cards`)
    }

    // An invalid/missing route discipline must not masquerade as Discovery.
    const missingDiscipline = renderToStaticMarkup(React.createElement(
      router.MemoryRouter,
      { initialEntries: ['/unknown'] },
      React.createElement(AuthContext.Provider, { value: authValue },
        React.createElement(FavoritesContext.Provider, { value: favoritesValue },
          React.createElement(router.Routes, null,
            React.createElement(router.Route, {
              path: '/unknown',
              element: React.createElement(SubjectPage, { theme: 'light', onToggleTheme: () => {}, playerId: 'guest' }),
            })))),
    ))
    assert.doesNotMatch(missingDiscipline, /data-subject="discovery"/)
  } finally {
    await vite.close()
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
  }
})
