import { test } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { DISCIPLINE_DESCRIPTIONS, DISCIPLINE_LABELS } from './learningCatalog.js'
import { formatDigits } from '../utils/mathHeroText.js'
import { SUBJECT_GROUPS, totalKeyQuestLessons } from './subjectDashboardData.js'
import { MATH_BANDS, MATH_UNITS } from './mathAcademy.js'

const expectedSubjects = [
  { path: '/math', id: 'math', count: 4, entries: ['math-hero', 'shape-explorer', 'adventure-run', 'math-master'] },
  { path: '/coding', id: 'coding', count: 3, entries: ['html-architect', 'pro-coder', 'roboforge-3d'] },
  { path: '/typing', id: 'typing', count: 2, entries: ['key-quest', 'sky-typewriter'] },
  { path: '/creative-design', id: 'creative-design', count: 2, entries: ['game-studio', 'brain-challenge'] }, // the Brain Challenge card comes from catalog/extraEntries.js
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
    assert.doesNotMatch(home, /href="\/discovery"/)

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
        const countText = ARCADE_TEXT[language].activityCount(subject.id === 'math' ? String(subject.count) : formatDigits(String(subject.count), language))

        assert.match(markup, new RegExp(`data-subject="${subject.id}"`), `${subject.path}: correct route discipline in ${language}`)
        const heading = subject.id === 'math'
          ? (language === 'bn' ? 'গণিত একাডেমি' : 'Math Academy')
          : DISCIPLINE_LABELS[language][subject.id]
        assert.match(markup, new RegExp(`<h1>${heading}</h1>`), `${subject.path}: localized heading`)
        assert.ok(markup.includes(DISCIPLINE_DESCRIPTIONS[language][subject.id]), `${subject.path}: localized description`)
        assert.ok(markup.includes(countText), `${subject.path}: localized count ${countText}`)
        assert.deepEqual([...markup.matchAll(/data-entry="([^"]+)"/g)].map((match) => match[1]), subject.entries, `${subject.path}: exact primary activity identities`)
        assert.equal(titles.length, subject.count, `${subject.path}: exact rendered card count`)
        assert.match(markup, subject.id === 'math' ? /math-academy-hero/ : /subject-learning-start/, `${subject.path}: start/continue learning section is rendered`)
        assert.equal([...markup.matchAll(/data-subject-group="/g)].length > 0, true, `${subject.path}: activities are organized into dashboard sections`)
        for (const group of SUBJECT_GROUPS[subject.id]) {
          assert.ok(markup.includes(ARCADE_TEXT[language].subjectDashboard.group[group.id]), `${subject.path}: localized ${group.id} section heading`)
          const hint = ARCADE_TEXT[language].subjectDashboard.groupHint[group.id]
          if (hint) assert.ok(markup.includes(hint), `${subject.path}: localized ${group.id} section guidance`)
        }
        if (subject.id === 'math') {
          assert.equal((markup.match(/<details class="math-unit">/g) ?? []).length, 12)
          assert.equal((markup.match(/<summary>/g) ?? []).length, 12, 'all units have an enabled native disclosure')
          assert.match(markup, /aria-controls="math-parent-summary"/)
          assert.match(markup, /0\/3/)
          assert.doesNotMatch(markup, /subject-learning-start/)
          assert.equal((markup.match(/href="\/math\?lesson=counting"/g) ?? []).length, 2)
          assert.equal((markup.match(/href="\/math\?lesson=place-value"/g) ?? []).length, 1)
          assert.equal((markup.match(/href="\/math\?lesson=compare"/g) ?? []).length, 1)
          assert.equal((markup.match(/href="\/math\?lesson=number-lines"/g) ?? []).length, 2)
          assert.equal((markup.match(/href="\/math\?practice=number-world"/g) ?? []).length, 1)
          assert.equal((markup.match(/href="\/math\?lesson=join-take-away"/g) ?? []).length, 1)
          assert.equal((markup.match(/href="\/math\?lesson=exchange-a-ten"/g) ?? []).length, 1)
          for (const slug of ['counting', 'place-value', 'compare', 'number-lines', 'number-world', 'join-take-away', 'exchange-a-ten', 'make-a-ten', 'check-with-the-inverse', 'equal-groups', 'share-and-group', 'decide-with-remainders', 'turn-and-sort-shapes', 'find-the-mirror-line', 'measure-with-a-ruler', 'around-or-inside', 'same-whole-equal-parts', 'fractions-of-different-wholes', 'build-a-decimal', 'read-the-clock', 'how-long-did-it-take', 'make-the-change', 'keep-the-ratio', 'find-the-price-for-one', 'percent-off', 'balance-both-sides', 'read-the-bar-chart', 'from-rule-to-graph', 'divide-in-chunks', 'build-volume-in-layers', 'fractions-beyond-one', 'add-and-subtract-decimals', 'predict-and-draw']) {
            const lessonMarkup = renderAt(slug === 'number-world' ? '/math?practice=number-world' : `/math?lesson=${slug}`)
            assert.ok(lessonMarkup.includes(`data-lesson-route="${slug}"`))
            assert.doesNotMatch(lessonMarkup, /data-math-unit=|subject-learning-start/)
            assert.ok(lessonMarkup.includes(language === 'en' ? 'Loading lesson…' : 'পাঠ খুলছে…'))
          }
          const mapMarkup = markup.split('data-math-map="true"')[1].split('<div class="subject-groups">')[0]
          assert.doesNotMatch(mapMarkup, /[০-৯]/u, 'the learning map uses standard numerals in both languages')
          for (const band of MATH_BANDS) assert.ok(markup.includes(band.title[language]))
          for (const unit of MATH_UNITS) {
            assert.ok(markup.includes(unit.title[language]))
            assert.ok(markup.includes(unit.objective[language]))
            assert.ok(markup.includes(unit.missing[language]))
          }
          for (const href of ['/games/math-hero', '/games/math-hero-pro', '/games/math-hero-pro-plus', '/games/math-master', '/games/shape-explorer', '/games/bouncy-hop?track=count']) {
            assert.ok(markup.includes(`href="${href}"`))
          }
          assert.ok(markup.includes(language === 'en' ? 'Questions and explanations in English' : 'প্রশ্ন ও ব্যাখ্যা ইংরেজিতে'))
        } else assert.doesNotMatch(markup, /data-math-map/)
        if (subject.id === 'typing') {
          assert.ok(markup.includes(language === 'en' ? 'Continue Learning' : 'শেখা চালিয়ে যাও'), markup)
          if (language === 'en') {
            assert.match(markup, /1 of \d+ Key Quest lessons completed/)
            assert.match(markup, /best typing speed: 34 WPM/)
          } else {
            assert.ok(markup.includes(`${formatDigits(String(totalKeyQuestLessons()), language)}টির মধ্যে ${formatDigits('1', language)}টি কি কোয়েস্ট পাঠ সম্পন্ন`), markup)
            assert.ok(markup.includes(`কি কোয়েস্টে সর্বোচ্চ টাইপিং গতি: ${formatDigits('34', language)} শব্দ/মিনিট`), markup)
          }
        } else if (subject.id !== 'math') {
          assert.ok(markup.includes(language === 'en' ? 'Start Learning' : 'শেখা শুরু করো'))
        }

        const refreshed = renderAt(subject.path, typingFixture)
        assert.equal(refreshed, markup, `${subject.path}: direct refresh renders the same subject and cards`)
      }
    }

    languagePreference.set('en')
    const run = {
      level: 1, questionNumber: 1, totalXp: 0, lives: 1, correctAnswers: 0,
      question: { left: 1, right: 2, operator: '+', answer: 3, options: [1, 2, 3, 4] },
      gameOver: null, deadline: null, feedback: null,
    }
    for (const mathHeroProgress of [null, { level: 1, questionNumber: 1 }, {
      ...run, gameOver: { finalScore: 0, finalLevel: 1, correctAnswers: 0 },
    }]) {
      assert.match(renderAt('/math', { mathHeroProgress, gamification: { totalXp: 400 } }), /Start: Count the Apples/)
    }
    const savedMath = renderAt('/math', { mathHeroProgress: run, games: { 'math-master': { levels: { 2: { bestAccuracy: 80 } } } } })
    assert.match(savedMath, /Continue: Math Hero/)
    assert.match(savedMath, /Math Master personal best · Level 2, 80% accuracy/)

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

    assert.deepEqual(storageWrites.filter(([key]) => key.includes('tutorial-progress') || key.toLowerCase().includes('xp')), [], 'rendering and subject navigation do not write game progress or XP')

    // An invalid or missing discipline must not render a subject.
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
    assert.doesNotMatch(missingDiscipline, /data-subject=/)
  } finally {
    await vite.close()
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
  }
})
