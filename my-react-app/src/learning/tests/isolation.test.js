// L1/L2: development-preview isolation (design 1.6, I2–I9). I1 (production build) is in
// isolation-build.test.js. These are NOT real-browser proofs; the real-browser tests B1–B6 run in
// Stage 2A-2 against the actual preview page (design 1.6 test levels).
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { AdapterProvider, MissingAdapterError, useLearningAdapter } from '../adapters/adapterContext.js'
import * as previewModule from '../adapters/preview.js'
import { createPreviewAdapter, PreviewInProductionError } from '../adapters/preview.js'
import { LIVE_DB_NAME, PREVIEW_DB_NAME } from '../store/schema.js'
import { forbiddenReached, REPO_ROOT, rel, walkImports } from './importGraph.js'
import { freshFactory, playFlight, playStation, reportAnswers, USER_A } from './helpers.js'

const abs = (p) => resolve(REPO_ROOT, p)
const listFiles = (dir) => (existsSync(dir) ? readdirSync(dir, { recursive: true }).map((f) => join(dir, f)).filter((f) => statSync(f).isFile()) : [])

/* ------------------------------------------------------------------ I2 build configuration */

test('I2: vite.config.js still builds exactly the three existing pages; nothing under dev-preview/ is in public/', () => {
  const config = readFileSync(abs('vite.config.js'), 'utf8')
  const inputBlock = config.slice(config.indexOf('input: {'), config.indexOf('}', config.indexOf('input: {')) + 1)
  const inputs = [...inputBlock.matchAll(/path\.resolve\(__dirname,\s*'([^']+)'\)/g)].map((m) => m[1])
  assert.deepEqual(inputs, ['index.html', 'share/math-hero/index.html', 'quiz/index.html'])
  assert.ok(!/dev-preview|learning/.test(config), 'vite.config.js does not mention the preview or src/learning')
  assert.equal(existsSync(abs('public/dev-preview')), false)
  assert.equal(listFiles(abs('public')).some((f) => /phase2a|dev-preview/i.test(f)), false)
})

/* ------------------------------------------------------------------ I3 / I4 import graphs */

test('I3: the preview adapter\'s import graph reaches no Supabase, XP, progress, auth, badge, achievement, registry or live-adapter code', () => {
  const graph = walkImports(abs('src/learning/adapters/preview.js'))
  assert.deepEqual(graph.unresolved, [])
  assert.deepEqual(forbiddenReached(graph), [])
  assert.ok(graph.files.every((f) => f.startsWith('src/learning/')), `only src/learning/ files: ${graph.files.join(', ')}`)
})

test('I3: the dev-preview entry page\'s import graph is clean', { skip: !existsSync(abs('dev-preview/phase-2a/main.jsx')) && 'dev-preview/phase-2a/main.jsx is created in Stage 2A-2' }, () => {
  const graph = walkImports(abs('dev-preview/phase-2a/main.jsx'))
  assert.deepEqual(forbiddenReached(graph), [])
})

test('I4: files in the new game folders import none of the forbidden modules (vacuous until 2A-2 creates them)', () => {
  const files = [...listFiles(abs('src/games/sky-science')), ...listFiles(abs('src/games/world-explorer'))].filter((f) => /\.(js|jsx)$/.test(f))
  for (const file of files) assert.deepEqual(forbiddenReached(walkImports(file)), [], rel(file))
})

// Production boundary (World Explorer 3D release). World Explorer and the LIVE adapter are part of
// the production app; everything preview-only, review-only, fixture-only or still unreleased is not.
const PRODUCTION_ENTRIES = ['src/main.jsx', 'src/arcade-entry.jsx', 'src/App.jsx', 'src/games/registry.js']
const NEVER_IN_PRODUCTION = [
  (f) => f.startsWith('dev-preview/'),
  (f) => f.startsWith('review/'),
  (f) => f === 'src/learning/adapters/preview.js',
  (f) => f === 'src/learning/adapters/review.js',
  (f) => f === 'src/learning/policyFixture.js',
  (f) => f.startsWith('src/learning/tests/'),
  (f) => f.startsWith('src/games/sky-science/'), // Sky Science Explorer is not released
  (f) => f === 'src/learning/content/index.js', // pulls in the unreleased Sky Science content
]

test('I4/I5: the production graph excludes Discovery activities, preview, review, the fixture policy and Sky Science', () => {
  for (const entry of PRODUCTION_ENTRIES) {
    if (!existsSync(abs(entry))) continue
    const graph = walkImports(abs(entry))
    assert.deepEqual(graph.unresolved, [], entry)
    const hits = graph.files.filter((f) => NEVER_IN_PRODUCTION.some((test) => test(f)))
    assert.deepEqual(hits, [], `${entry} reaches code that must stay out of production`)
  }
  const registry = walkImports(abs('src/games/registry.js'))
  assert.deepEqual(registry.files.filter((file) => /^src\/games\/(world-explorer(?:-live)?|discovery-labs)\//.test(file)), [])
  for (const forbidden of [
    'src/games/world-explorer-live/index.jsx',
    'src/games/world-explorer-live/liveServer.js',
    'src/learning/adapters/live.js',
    'src/learning/productPolicy.js',
    'src/learning/store/transactions.js',
  ]) assert.ok(!registry.files.includes(forbidden), `the production registry must not reach ${forbidden}`)
})

test('I4/I5: Supabase is reached only through the live server; src/learning and the game itself stay clean', () => {
  const liveGame = walkImports(abs('src/games/world-explorer-live/index.jsx'))
  assert.deepEqual(liveGame.unresolved, [])
  const reachers = liveGame.files.filter((f) => /^src\/(learning|games\/world-explorer)\//.test(f) && f !== 'src/learning/adapters/live.js')
  for (const file of reachers) assert.deepEqual(forbiddenReached(walkImports(abs(file))), [], `${file} must not reach Supabase or shared XP code`)
  assert.ok(liveGame.files.includes('src/games/world-explorer-live/liveServer.js'))
})

test('I4/I5: the older games still never import src/learning, Sky Science or World Explorer', () => {
  for (const dir of ['src/games/sky-runner', 'src/games/skyward-explorer']) {
    for (const file of listFiles(abs(dir)).filter((f) => /\.(js|jsx)$/.test(f))) {
      const source = readFileSync(file, 'utf8')
      assert.ok(!/learning\/|sky-science|world-explorer/.test(source), `${rel(file)} imports new code`)
    }
  }
})

test('P1: the live adapter accepts only the approved production policy, never the test fixture or the pending one', async () => {
  const { createLiveAdapter } = await import('../adapters/live.js')
  const { APPROVED_PRODUCT_POLICY } = await import('../productPolicy.js')
  const { PRODUCT_POLICY, PolicyPendingError } = await import('../xpRules.js')
  const { TEST_FIXTURE_POLICY } = await import('../policyFixture.js')
  const { createFakeServer } = await import('./helpers.js')
  const fake = createFakeServer()
  const server = fake.adapterServer()
  assert.equal(APPROVED_PRODUCT_POLICY.fixture, undefined, 'the approved policy carries no fixture flag')
  assert.throws(() => createLiveAdapter({ policy: TEST_FIXTURE_POLICY, server, factory: freshFactory() }), /fixture/i)
  assert.throws(() => createLiveAdapter({ policy: PRODUCT_POLICY, server, factory: freshFactory() }), PolicyPendingError)
  const guest = createLiveAdapter({ policy: APPROVED_PRODUCT_POLICY, server, factory: freshFactory() })
  assert.equal(guest.kind, 'live')
  assert.equal(guest.playerId(), 'guest', 'no session user: the guest adapter, which never talks to the server')
  assert.equal((await guest.syncNow()).handedOff, 0)
  assert.equal(fake.calls.rpc, 0)
  guest.store.close()
})

test('P2: a signed-in World Explorer visit awards through the live server exactly once, even when synced repeatedly', async () => {
  const { createLiveAdapter } = await import('../adapters/live.js')
  const { APPROVED_PRODUCT_POLICY } = await import('../productPolicy.js')
  const { createFakeServer } = await import('./helpers.js')
  const fake = createFakeServer()
  fake.signIn(USER_A)
  const adapter = createLiveAdapter({ policy: APPROVED_PRODUCT_POLICY, server: fake.adapterServer(), factory: freshFactory() })
  await adapter.ready()
  assert.equal(adapter.playerId(), USER_A)
  const visit = (await adapter.world.startVisit('sundarbans')).visit.roundKey
  await playStation(adapter, visit, 'sundarbans', 1)
  assert.equal(fake.calls.rpc, 0, 'nothing is sent before the visit is sealed')
  await adapter.world.sealVisit(visit)
  await adapter.syncNow()
  await adapter.syncNow()
  assert.equal(fake.profile(USER_A).xp, 4)
  assert.equal(fake.profile(USER_A).gameXp['world-explorer'], 4)
  assert.equal(fake.calls.rpc, 1, 'a synced round is never submitted again')
  adapter.store.close()
})

/* ------------------------------------------------------------------ I5 no fallback */

test('I5: a game rendered WITHOUT an adapter provider throws; there is no default adapter', () => {
  const Game = () => { useLearningAdapter(); return null }
  assert.throws(() => renderToString(createElement(Game)), MissingAdapterError)
  assert.throws(() => renderToString(createElement(AdapterProvider, { adapter: null }, createElement(Game))), MissingAdapterError)
  const adapter = createPreviewAdapter({ factory: freshFactory() })
  assert.doesNotThrow(() => renderToString(createElement(AdapterProvider, { adapter }, createElement(Game))))
  adapter.store.close()
  assert.equal(Object.keys(previewModule).some((k) => /live/i.test(k)), false, 'the preview module exposes nothing live')
})

/* ------------------------------------------------------------------ I8 production guard */

test('I8: createPreviewAdapter() throws in a production build', () => {
  assert.throws(() => createPreviewAdapter({ factory: freshFactory(), env: { PROD: true } }), PreviewInProductionError)
})

/* ------------------------------------------------------------------ I6 / I7 / I9 runtime */

function installSpies({ seed = {} } = {}) {
  const calls = { fetch: 0, xhr: 0, ws: 0, lsWrites: 0, supabase: 0, events: [] }
  const saved = {}
  const swap = (key, value) => { saved[key] = Object.getOwnPropertyDescriptor(globalThis, key); Object.defineProperty(globalThis, key, { value, configurable: true, writable: true }) }
  swap('fetch', async () => { calls.fetch += 1; throw new Error('network blocked by test') })
  swap('XMLHttpRequest', class { constructor() { calls.xhr += 1 } })
  swap('WebSocket', class { constructor() { calls.ws += 1 } })
  const data = new Map(Object.entries(seed))
  swap('localStorage', {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: () => { calls.lsWrites += 1 },
    removeItem: () => { calls.lsWrites += 1 },
    clear: () => { calls.lsWrites += 1 },
    key: (i) => [...data.keys()][i] ?? null,
    get length() { return data.size },
  })
  const counting = new Proxy({}, { get: () => { calls.supabase += 1; return () => counting } })
  swap('supabase', counting)
  const target = new EventTarget()
  const origDispatch = target.dispatchEvent.bind(target)
  target.dispatchEvent = (e) => { calls.events.push(e.type); return origDispatch(e) }
  swap('window', target)
  const restore = () => {
    for (const [key, desc] of Object.entries(saved)) {
      if (desc) Object.defineProperty(globalThis, key, desc)
      else delete globalThis[key]
    }
  }
  return { calls, data, restore }
}

async function fullPreviewPlaythrough(factory) {
  let a = createPreviewAdapter({ factory })
  await a.ready()
  for (const [band, gates, checks] of [['4-6', 6, 2], ['7-8', 8, 3], ['9-10', 8, 4]]) {
    await playFlight(a, { band, primary: Array(gates).fill(true), checks: Array(checks).fill(true) })
  }
  let v = (await a.world.startVisit('sundarbans')).visit.roundKey
  await playStation(a, v, 'sundarbans', 1)
  await playStation(a, v, 'sundarbans', 2, { wrongFirst: 1 })
  a._db().close() // abandonment
  a.store.close()
  a = createPreviewAdapter({ factory }) // resume
  await a.ready()
  v = (await a.world.startVisit('sundarbans')).visit.roundKey
  for (const n of [3, 4, 5]) await playStation(a, v, 'sundarbans', n)
  await a.world.fileReport(v, 'sundarbans', 'A', reportAnswers(3))
  v = (await a.world.startVisit('sundarbans')).visit.roundKey
  await a.world.fileReport(v, 'sundarbans', 'B', reportAnswers(5)) // retry
  await a.syncNow()
  return a
}

test('I6/I7: full preview playthrough → zero network calls, zero localStorage writes, only the preview database', async () => {
  const spies = installSpies()
  try {
    const factory = freshFactory()
    const a = await fullPreviewPlaythrough(factory)
    assert.deepEqual([spies.calls.fetch, spies.calls.xhr, spies.calls.ws], [0, 0, 0])
    assert.equal(spies.calls.lsWrites, 0)
    assert.deepEqual((await factory.databases()).map((d) => d.name), [PREVIEW_DB_NAME])
    assert.ok(!(await factory.databases()).some((d) => d.name === LIVE_DB_NAME))
    assert.deepEqual(spies.calls.events.filter((t) => /^bulbuli:(xp-awarded|game-progress|round-complete)$/.test(t)), [])
    // resumed adapter: the abandoned visit sealed on Continue (stations 1–2: 4 + 2 = 6 XP), then the
    // visit with stations 3–5 (12) + report A (3/5 → 9) + completion (20) = 41. The retry (set B)
    // pays 0 XP, so it produces no award at all.
    assert.deepEqual(a.wouldBeAwards().map((w) => w.amount), [6, 41], 'would-be awards are recorded in memory only')
    a.store.close()
  } finally {
    spies.restore()
  }
})

test('I9: with a SIMULATED SIGNED-IN SESSION seeded, the preview still makes zero Supabase calls and changes nothing', async () => {
  const seed = {
    'sb-testref-auth-token': JSON.stringify({ access_token: 'fake', user: { id: USER_A } }),
    [`bulbuli.tutorial-progress.v1.${USER_A}`]: JSON.stringify({ games: { 'sky-runner': { plays: 3 } }, gamification: { totalXp: 120 } }),
    'bulbuli.tutorial-progress.v1.guest': JSON.stringify({ games: {}, gamification: { totalXp: 40 } }),
    'bulbuli.xp-queue.v1': JSON.stringify([
      { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', userId: USER_A, gameId: 'math-hero', amount: 5, createdAt: '2026-11-01T00:00:00Z' },
      { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', userId: USER_A, gameId: 'shape-hunt', amount: 3, createdAt: '2026-11-01T00:00:00Z' },
    ]),
  }
  const spies = installSpies({ seed })
  const before = JSON.stringify([...spies.data.entries()])
  try {
    const factory = freshFactory()
    const a = await fullPreviewPlaythrough(factory)
    assert.equal(spies.calls.supabase, 0, 'the fake Supabase client was never touched')
    assert.deepEqual([spies.calls.fetch, spies.calls.xhr, spies.calls.ws], [0, 0, 0], 'zero RPC / network calls')
    assert.equal(spies.calls.lsWrites, 0)
    assert.equal(JSON.stringify([...spies.data.entries()]), before, 'XP queue, account progress and guest progress byte-identical')
    assert.equal(a.playerId(), 'phase2a-preview', 'never the signed-in user')
    assert.ok((await a._db().transaction(['rounds']).objectStore('rounds').getAll()) !== null)
    a.store.close()
  } finally {
    spies.restore()
  }
})
