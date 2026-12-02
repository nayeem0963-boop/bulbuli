import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CATALOG, DISCIPLINES } from './learningCatalog.js'
import { EXTRA_ENTRIES, extraEntriesFor, withExtraEntries } from './extraEntries.js'
import { SUBJECT_GROUPS } from './subjectDashboardData.js'

test('extra catalogue cards have the same shape as the protected catalogue and never reuse an id', () => {
  const ids = new Set(CATALOG.map((entry) => entry.id))
  for (const entry of EXTRA_ENTRIES) {
    assert.ok(!ids.has(entry.id), `${entry.id} is not in the protected catalogue`)
    assert.ok(DISCIPLINES.includes(entry.primaryDiscipline))
    for (const field of ['title', 'tagline', 'learn', 'level']) assert.ok(entry[field].en && entry[field].bn, `${entry.id}: ${field} in both languages`)
    assert.ok(Array.isArray(entry.modes) && entry.modes.length === 1)
    assert.ok(Array.isArray(entry.favoriteIds))
  }
})

test('the Brain Challenge card sits in Creative Design, in its dashboard group, and opens a page the app treats as an arcade page', () => {
  const [iq] = extraEntriesFor('creative-design')
  assert.equal(iq.id, 'brain-challenge')
  assert.deepEqual(extraEntriesFor('math'), [])
  assert.ok(SUBJECT_GROUPS['creative-design'].some((group) => group.ids.includes('brain-challenge')))
  // App.jsx counts only /games/, /play/ and /share/ (and the subject pages) as arcade pages: the page must be under one of them
  assert.match(iq.modes[0].to, /^\/play\//)
  const routes = readFileSync(new URL('./subjectRouteElements.js', import.meta.url), 'utf8')
  assert.ok(routes.includes(`'${iq.modes[0].to}'`), 'the route table serves the card address')
  assert.deepEqual(withExtraEntries('creative-design', CATALOG.filter((entry) => entry.primaryDiscipline === 'creative-design')).map((entry) => entry.id), ['game-studio', 'brain-challenge'])
  assert.deepEqual(withExtraEntries('coding', [{ id: 'x' }]), [{ id: 'x' }])
})
