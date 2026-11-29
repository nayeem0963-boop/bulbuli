import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { REPO_ROOT, walkImports } from '../../learning/tests/importGraph.js'
import { BIOMES } from '../world-explorer/biomes/index.js'
import { EXPLORE_BIOME_IDS } from '../world-explorer/biomes/index.js'

const abs = (path) => resolve(REPO_ROOT, path)

test('Explore-only presents exactly the three supported biomes and an Explore action for each', () => {
  assert.deepEqual(EXPLORE_BIOME_IDS, ['sundarbans', 'amazon', 'sahara'])
  for (const id of EXPLORE_BIOME_IDS) assert.ok(BIOMES[id], `${id} has a procedural biome map`)
  const entry = readFileSync(abs('src/games/world-explorer-live/explore-only.jsx'), 'utf8')
  assert.match(entry, /EXPLORE_BIOME_IDS\.map/)
  assert.match(entry, /className="wx-primary" onClick=\{\(\) => setBiomeId\(id\)\}>\{labels\.explore\}/)
  assert.match(entry, /does not award XP/)
  assert.match(entry, /does not award XP[\s\S]*?ঘোরার মোড/)
  assert.doesNotMatch(entry, /Coming soon|File expedition report|Mission Log|Open station/i)
})

test('Explore-only production import graph cannot reach learning, XP, transaction or reviewer modules', () => {
  const graph = walkImports(abs('src/games/world-explorer-live/explore-only.jsx'))
  assert.deepEqual(graph.unresolved, [])
  for (const file of graph.files) {
    assert.ok(!file.startsWith('src/learning/'), `learning module reachable: ${file}`)
    assert.ok(!/supabase|\/xp\.js$|achievement|badge/i.test(file), `XP or account module reachable: ${file}`)
  }
  assert.ok(graph.files.includes('src/games/world-explorer/ExpeditionCanvas.jsx'))
  assert.ok(graph.files.includes('src/games/world-explorer/ExplorerController.jsx'))
  assert.ok(graph.files.includes('src/games/world-explorer/rendering/AmazonFauna.jsx'))
  assert.ok(!graph.files.includes('src/games/world-explorer-live/index.jsx'))
  for (const file of graph.files.filter((f) => /\.(js|jsx)$/.test(f))) {
    const source = readFileSync(abs(file), 'utf8')
    assert.ok(!/\.glb(?:\?url)?/.test(source), `active Explore-only module references a GLB: ${file}`)
  }
})

test('Explore-only disables station scene markers and exposes no learning completion calls', () => {
  const entry = readFileSync(abs('src/games/world-explorer-live/explore-only.jsx'), 'utf8')
  const canvas = readFileSync(abs('src/games/world-explorer/ExpeditionCanvas.jsx'), 'utf8')
  assert.match(entry, /showStations=\{false\}/)
  assert.match(canvas, /showStations = true/)
  assert.match(canvas, /showStations \? biome\.stations\.map/)
  for (const forbidden of ['createLiveAdapter', 'APPROVED_PRODUCT_POLICY', 'award_xp', 'fileReport', 'startVisit', 'sealVisit', 'createTransaction']) {
    assert.ok(!entry.includes(forbidden), `Explore-only entry must not contain ${forbidden}`)
  }
})

test('Explore-only keeps keyboard, touch movement, flight, and touch camera controls wired to shared input', () => {
  const entry = readFileSync(abs('src/games/world-explorer-live/explore-only.jsx'), 'utf8')
  assert.match(entry, /useKeyboardInput\(inputRef, activeRef\)/)
  assert.match(entry, /hold\('touchX', -1\)/)
  assert.match(entry, /hold\('touchY', 1\)/)
  assert.match(entry, /inputRef\.current\.touchFly/)
  assert.match(entry, /inputRef\.current\.touchTurn/)
  assert.match(entry, /<GestureControls inputRef=\{inputRef\}/)
  assert.match(entry, /aria-label=\{labels\.cameraLeft\}/)
  assert.match(entry, /aria-label=\{labels\.cameraRight\}/)
  assert.match(entry, /cameraLeft: 'ক্যামেরা বাঁয়ে ঘোরাও'/)
})

test('learning entry remains a separate reviewer-gated path with the pending policy unchanged', () => {
  const source = readFileSync(abs('src/games/world-explorer-live/index.jsx'), 'utf8')
  const policy = readFileSync(abs('src/learning/xpRules.js'), 'utf8')
  assert.match(source, /shippableOnly\(ALL_ITEMS, \[\.\.\.REVIEWERS\]\)/)
  assert.match(source, /APPROVED_PRODUCT_POLICY/)
  assert.match(policy, /export const PENDING/)
  assert.match(policy, /export const PRODUCT_POLICY/)
})

test('active catalog loader selects Explore-only while existing legacy XP identifiers remain untouched', () => {
  const registry = readFileSync(abs('src/games/registry.js'), 'utf8')
  assert.match(registry, /load: \(\) => import\('\.\/world-explorer-live\/explore-only\.jsx'\)/)
  const oldLearning = readFileSync(abs('src/learning/store/transactions.js'), 'utf8')
  assert.match(oldLearning, /SKY_GAME_ID = 'sky-runner'/)
  const history = readFileSync(abs('src/catalog/learningCatalog.test.js'), 'utf8')
  assert.match(history, /shape-hunt/)
})
