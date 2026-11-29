
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  ARCHIVED_GAME_IDS, CATALOG, CATALOG_FILTERS, CATEGORY_LABELS, LEARNING_CATEGORIES, catalogCounts, catalogGameIds,
  DISCIPLINES, DISCOVERY, disciplineCounts, entriesForDiscipline, linkedModesForDiscipline,
  entriesFor, entryForGame, getCatalogEntry, hasModePicker, playableModes,
} from './learningCatalog.js'
import { GAME_ZONES } from '../games/categories.js'
import { BADGES } from '../data/badgesConfig.js'

// registry.js imports JSX, which node can't load, so read its source: each game's id and whether it's hidden.
const registrySource = readFileSync(new URL('../games/registry.js', import.meta.url), 'utf8')
const REGISTRY = registrySource.split(/\r?\n[ \t]*\{[ \t]*\r?\n[ \t]*id: '/).slice(1).map((entry) => ({
  id: entry.slice(0, entry.indexOf("'")),
  hidden: /\n\s*hidden: true,/.test(entry.slice(0, entry.indexOf('\n  },'))),
  path: entry.match(/\n\s*path: '([^']+)'/)?.[1] ?? null,
}))
const REGISTRY_IDS = REGISTRY.map((game) => game.id)

test('the catalogue has eight Play & Learn and four Build & Create cards, in order', () => {
  assert.deepEqual(entriesFor('play-learn').map((e) => e.id), [
    'math-hero', 'shape-explorer', 'adventure-run',
    'sky-typewriter', 'key-quest', 'sky-science-explorer', 'world-explorer', 'html-architect',
  ])
  assert.deepEqual(entriesFor('build-create').map((e) => e.id), [
    'math-master', 'pro-coder', 'game-studio', 'roboforge-3d',
  ])
  assert.equal(CATALOG.length, 12)
  assert.equal(new Set(CATALOG.map((e) => e.id)).size, CATALOG.length, 'entry ids are unique')
})

test('each active catalog entry has one verified primary discipline and counts once', () => {
  const expected = {
    'math-hero': 'math',
    'shape-explorer': 'math',
    'adventure-run': 'math', // Letter Hop remains a cross-link from this mixed-discipline card.
    'sky-typewriter': 'typing',
    'key-quest': 'typing',
    'sky-science-explorer': DISCOVERY,
    'world-explorer': DISCOVERY,
    'html-architect': 'coding',
    'math-master': 'math',
    'pro-coder': 'coding',
    'game-studio': 'creative-design',
    'roboforge-3d': 'coding', // computational-thinking/command puzzle; not a second design studio.
  }

  assert.deepEqual(DISCIPLINES, ['math', 'coding', 'typing', 'creative-design'])
  assert.deepEqual(CATALOG.map(({ id, primaryDiscipline }) => [id, primaryDiscipline]), Object.entries(expected))
  assert.equal(CATALOG.every((entry) => typeof entry.primaryDiscipline === 'string'), true)
  assert.deepEqual(disciplineCounts(), {
    math: 4, coding: 3, typing: 2, 'creative-design': 1, discovery: 2,
  })
  assert.equal(Object.values(disciplineCounts()).reduce((sum, count) => sum + count, 0), CATALOG.length)
  assert.deepEqual(entriesForDiscipline('math').map((entry) => entry.id), ['math-hero', 'shape-explorer', 'adventure-run', 'math-master'])
  assert.deepEqual(entriesForDiscipline(DISCOVERY).map((entry) => entry.id), ['sky-science-explorer', 'world-explorer'])
  assert.deepEqual(linkedModesForDiscipline(DISCOVERY).map(({ entry, mode }) => [entry.id, mode.id]), [['adventure-run', 'letter-hop']])
  assert.equal(disciplineCounts()[DISCOVERY], 2, 'the supplemental Letter Hop link does not add another catalog-card count')
})

test('every card says what is learnt, for which ages, in which category and at what level (en + bn)', () => {
  for (const entry of CATALOG) {
    assert.ok(GAME_ZONES.includes(entry.zone), `${entry.id}: zone`)
    assert.ok(LEARNING_CATEGORIES.includes(entry.category), `${entry.id}: category`)
    assert.match(entry.ages, /^\d+(–\d+|\+)$/, `${entry.id}: ages`)
    for (const field of ['title', 'tagline', 'learn', 'level']) {
      for (const lang of ['en', 'bn']) {
        assert.ok(entry[field]?.[lang]?.trim(), `${entry.id}: ${field}.${lang}`)
      }
    }
    assert.ok(entry.modes.length >= 1, `${entry.id}: at least one mode`)
  }

  for (const lang of ['en', 'bn']) {
    for (const filter of CATALOG_FILTERS) {
      assert.ok(CATEGORY_LABELS[lang][filter], `label ${lang}.${filter}`)
    }
  }
})

test('there is no arcade / entertainment category', () => {
  assert.ok(!CATALOG_FILTERS.includes('arcade'))
  assert.deepEqual(CATALOG_FILTERS, [
    'all', 'math', 'shapes', 'science', 'language', 'coding', 'create',
  ])
})

test('every visible registry game is reachable from exactly one card; archived ones from none', () => {
  const used = catalogGameIds()

  for (const id of used) {
    assert.ok(REGISTRY_IDS.includes(id), `${id} is a registry game`)
  }

  for (const game of REGISTRY) {
    const owners = CATALOG.filter((entry) =>
      entry.modes.some((mode) => mode.gameId === game.id),
    )

    if (ARCHIVED_GAME_IDS.includes(game.id)) {
      assert.equal(owners.length, 0, `${game.id} is archived, so no card opens it`)
      assert.ok(game.hidden, `${game.id} is archived, so its registry entry is hidden`)
    } else {
      assert.equal(owners.length, 1, `${game.id} belongs to exactly one card`)
      assert.ok(!game.hidden, `${game.id} is in the catalogue, so it isn't hidden`)
    }
  }
})

test('Neon Velocity and Skyward Explorer are archived and excluded from catalogue counts', () => {
  assert.deepEqual(ARCHIVED_GAME_IDS, ['neon-velocity', 'skyward-explorer'])
  assert.ok(REGISTRY_IDS.includes('neon-velocity'))
  assert.ok(REGISTRY_IDS.includes('skyward-explorer'))
  assert.equal(entryForGame('neon-velocity'), null)
  assert.equal(entryForGame('skyward-explorer'), null)
  assert.equal(getCatalogEntry('skyward-explorer'), null)

  const total = GAME_ZONES.reduce((n, zone) => n + catalogCounts(zone).all, 0)
  assert.equal(total, 12)

  const sitemap = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8')
  assert.ok(!sitemap.includes('neon-velocity'))
})

test('Math Hero: Starter, Challenge and Advanced open the three existing games', () => {
  const entry = getCatalogEntry('math-hero')

  assert.deepEqual(entry.modes.map((m) => [m.id, m.gameId]), [
    ['starter', 'math-hero'],
    ['challenge', 'math-hero-pro'],
    ['advanced', 'math-hero-pro-plus'],
  ])

  assert.ok(hasModePicker(entry))
})

test('Shape Explorer is a single lightweight replacement game', () => {
  assert.equal(getCatalogEntry('shape-explorer').modes[0].gameId, 'shape-explorer')
  assert.deepEqual(getCatalogEntry('shape-explorer').favoriteIds, ['shape-explorer'])
  const source = readFileSync(new URL('../games/shape-explorer/index.jsx', import.meta.url), 'utf8')
  const registryEntry = registrySource.match(/id: 'shape-explorer',[\s\S]*?load: \(\) => import\('\.\/shape-explorer\/index\.jsx'\)/)?.[0]
  assert.doesNotMatch(source, /three|\.glb|GLTF/i)
  assert.match(source, /const GAME_ID = 'shape-hunt'/)
  assert.match(registryEntry ?? '', /progressId: 'shape-hunt'/, 'the replacement keeps XP writes on the server-accepted historical game ID')
  assert.match(source, /const record = games\[GAME_ID\] \?\? \{\}/, 'legacy Shape Hunt progress stays readable')
  assert.equal([...source.matchAll(/\brecord\./g)].length, 1, 'legacy progress only feeds the displayed best score; it is not used to unlock or finish new play')
  assert.match(source, /const \[tab, setTab\] = useState\('discover'\)/, 'old records do not skip the new activity start')
  assert.match(source, /const \[challengeDone, setChallengeDone\] = useState\(false\)/, 'old records do not mark a new challenge complete')
})

test('Adventure Run has two playable learning modes and two coming soon with no game behind them', () => {
  const entry = getCatalogEntry('adventure-run')

  assert.deepEqual(entry.modes.map((m) => m.id), [
    'multiplication-hop', 'letter-hop', 'number-dash', 'pattern-run',
  ])

  assert.deepEqual(playableModes(entry).map((m) => [m.id, m.gameId, m.search ?? '']), [
    ['multiplication-hop', 'bouncy-hop', '?track=count'],
    ['letter-hop', 'bouncy-hop', '?track=letters'],
  ])

  for (const id of ['number-dash', 'pattern-run']) {
    const mode = entry.modes.find((m) => m.id === id)
    assert.equal(mode.comingSoon, true)
    assert.equal(mode.gameId, undefined)
    assert.equal(mode.href, undefined)
    assert.equal(mode.to, undefined)
  }
})

test('Sky Explorer retains its original progress ID and Skyward Explorer stays outside the catalogue', () => {
  assert.equal(getCatalogEntry('sky-science-explorer').title.en, 'Sky Explorer')
  assert.equal(getCatalogEntry('sky-science-explorer').modes[0].gameId, 'sky-science-explorer')
  assert.match(readFileSync(new URL('../games/discovery-labs/index.jsx', import.meta.url), 'utf8'), /const GAME_ID = 'sky-science-explorer'/)
  assert.ok(!REGISTRY_IDS.includes('sky-runner'))
  assert.ok(!REGISTRY_IDS.includes('ball-dash'))
  assert.ok(!REGISTRY_IDS.includes('shape-hunt'))
  assert.ok(!REGISTRY_IDS.includes('shape-sorting'))
  assert.equal(getCatalogEntry('skyward-explorer'), null)
  assert.ok(REGISTRY_IDS.includes('skyward-explorer'))
  assert.equal(entryForGame('skyward-explorer'), null)
  // World Explorer 3D is now a normal catalogue card, under its own id, not the archived Skyward Explorer's
  assert.equal(CATALOG.filter((e) => /World Explorer/.test(e.title.en)).map((e) => e.id).join(), 'world-explorer')
})

test('RoboForge keeps its Shapes & Space filter and Coding primary home for intermediate creators', () => {
  const entry = getCatalogEntry('roboforge-3d')

  assert.equal(entry.zone, 'build-create')
  assert.equal(entry.category, 'shapes')
  assert.equal(entry.primaryDiscipline, 'coding')
  assert.equal(entry.level.en, 'Intermediate')
  assert.equal(entry.ages, '12+')
  assert.deepEqual(entry.favoriteIds, ['roboforge-3d'])
  assert.equal(entry.modes[0].gameId, 'roboforge-3d')
})

test('single-mode cards open the same address as before; course and studio keep theirs', () => {
  assert.equal(getCatalogEntry('pro-coder').modes[0].href, '/quiz/?course=html')
  assert.equal(getCatalogEntry('game-studio').modes[0].to, '/game')

  for (const id of [
    'sky-typewriter',
    'key-quest',
    'sky-science-explorer',
    'world-explorer',
    'html-architect',
    'math-master',
    'roboforge-3d',
  ]) {
    const entry = getCatalogEntry(id)
    assert.equal(hasModePicker(entry), false)
    assert.equal(entry.modes[0].gameId, id)
  }
})

test('favourites stay saved per game: every card heart uses registry ids that card opens', () => {
  for (const entry of CATALOG) {
    const opens = new Set(playableModes(entry).map((m) => m.gameId).filter(Boolean))

    for (const id of entry.favoriteIds) {
      assert.ok(opens.has(id), `${entry.id}: ${id}`)
    }

    assert.deepEqual(
      [...opens].sort(),
      [...entry.favoriteIds].sort(),
      `${entry.id}: every game's heart shows on the card`,
    )
  }
})

test('XP, badges and certificates keep their game ids: every badge game is still opened by a card', () => {
  const opened = new Set(catalogGameIds())
  const historicOnly = new Set(['shape-hunt', 'shape-sorting', 'sky-runner', 'ball-dash'])

  for (const badge of BADGES) {
    const gameId = badge.requirement?.gameId
    if (gameId) {
      assert.ok(opened.has(gameId) || historicOnly.has(gameId), `badge ${badge.id} (${gameId}) retains a playable or historical game id`)
    }
  }
  assert.ok(BADGES.some((badge) => badge.requirement?.gameId === 'shape-hunt'))
  assert.ok(BADGES.some((badge) => badge.requirement?.gameId === 'shape-sorting'))
})

test('pill counts: one per card, and each zone adds up', () => {
  assert.deepEqual(catalogCounts('play-learn'), {
    all: 8,
    math: 2,
    shapes: 1,
    science: 2,
    language: 2,
    coding: 1,
    create: 0,
  })

  assert.deepEqual(catalogCounts('build-create'), {
    all: 4,
    math: 1,
    shapes: 1,
    science: 0,
    language: 0,
    coding: 1,
    create: 1,
  })

  for (const zone of GAME_ZONES) {
    const counts = catalogCounts(zone)
    assert.equal(
      LEARNING_CATEGORIES.reduce((n, category) => n + counts[category], 0),
      counts.all,
    )
  }
})
