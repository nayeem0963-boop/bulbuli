import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CATALOG, DISCIPLINES, DISCIPLINE_DESCRIPTIONS, DISCIPLINE_LABELS, DISCOVERY } from './learningCatalog.js'
import { categoryFromSearch, launchedGameFromSearch, learnEntryFromSearch, playPath } from '../arcade/zone.js'
import { ARCADE_TEXT } from '../arcade/text.js'
import { SUBJECT_ROUTES } from './subjectRoutes.js'

const appSource = readFileSync(new URL('../App.jsx', import.meta.url), 'utf8')
const homeSource = readFileSync(new URL('../arcade/ArcadeHome.jsx', import.meta.url), 'utf8')
const pageSource = readFileSync(new URL('./SubjectPage.jsx', import.meta.url), 'utf8')
const dashboardSource = readFileSync(new URL('./SubjectDashboard.jsx', import.meta.url), 'utf8')

test('the four disciplines and supplemental Discovery have explicit direct routes', () => {
  assert.deepEqual(SUBJECT_ROUTES.map(({ path }) => path), ['/math', '/coding', '/typing', '/creative-design', '/discovery'])
  assert.match(appSource, /subjectRouteElements\(/, 'App uses the shared route-to-discipline mapping')
  assert.match(pageSource, /entriesForDiscipline\(id\)/)
  assert.match(dashboardSource, /CatalogTile/)
  assert.equal(CATALOG.length, 12)
})

test('the four-section portal remains on the homepage in either retained home mode', () => {
  assert.match(homeSource, /<SubjectExplorer text=\{text\} language=\{language\} \/>/)
  assert.doesNotMatch(homeSource, /mode === 'play-learn' && <SubjectExplorer/)
  assert.match(homeSource, /mode === 'build-create' && <RoboStudioHub/)
  assert.match(homeSource, /<h1 id="arcade-title">\{text\.heroTitle\}/)
})

test('discipline labels, descriptions and accessible counts are localized in English and Bangla', () => {
  for (const language of ['en', 'bn']) {
    for (const discipline of [...DISCIPLINES, DISCOVERY]) {
      assert.ok(DISCIPLINE_LABELS[language][discipline])
      assert.ok(DISCIPLINE_DESCRIPTIONS[language][discipline])
    }
    assert.equal(typeof ARCADE_TEXT[language].activityCount, 'function')
    assert.ok(ARCADE_TEXT[language].subjectHomeLabel)
    assert.ok(ARCADE_TEXT[language].discoveryNoXp)
  }
})

test('existing game, course, tool, drive and query-link routes remain declared', () => {
  for (const route of [
    'path="/games/:gameId"', 'path="/play/html-architect"', 'path="/games/html-architect"',
    'path="/quiz"', 'path="/game"', 'path="/drive"',
  ]) assert.ok(appSource.includes(route), `${route} remains supported`)

  assert.equal(categoryFromSearch('?category=math'), 'math')
  assert.equal(launchedGameFromSearch('?play=sky-typewriter'), 'sky-typewriter')
  assert.equal(learnEntryFromSearch('?learn=math-hero'), 'math-hero')
  assert.equal(playPath('math', '?utm_source=friend&track=letters'), '/?category=math&utm_source=friend')
  assert.ok(CATALOG.some((entry) => entry.modes.some((mode) => mode.search === '?track=letters')))
})

test('homepage metadata describes the four-section learning portal', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')
  const manifest = readFileSync(new URL('../../public/manifest.webmanifest', import.meta.url), 'utf8')
  const sitemap = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8')
  const netlify = readFileSync(new URL('../../netlify.toml', import.meta.url), 'utf8')

  assert.match(html, /Bulbuli — Learn\. Build\. Create\./)
  assert.match(html, /Creative Design/)
  assert.match(appSource, /isSubjectPath\(pathname\)/, 'subject routes get their own canonical/title metadata')
  const structured = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  assert.ok(structured, 'root fallback retains structured data')
  const schema = JSON.parse(structured[1])
  assert.match(schema.description, /Math, Coding, Typing and Creative Design/)
  assert.match(manifest, /Math, Coding, Typing and Creative Design/)
  for (const path of ['/math', '/coding', '/typing', '/creative-design', '/discovery']) {
    assert.ok(sitemap.includes(`https://bulbuli.org${path}`))
  }
  assert.match(netlify, /from\s*=\s*["']\/\*["']\s+to\s*=\s*["']\/index\.html["']\s+status\s*=\s*200/, 'direct subject navigation and refresh use the existing SPA fallback')
})

test('subject route shell does not import game engines or world rendering code', () => {
  assert.doesNotMatch(pageSource, /GameModal|ExpeditionCanvas|three|\.glb|world-explorer-live|\/games\/.*index/)
})
