import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { withAdventureModes } from './adventureModes.js'
import { TRACKS } from './engine.js'
import { getCatalogEntry, playableModes } from '../../catalog/learningCatalog.js'
import { withLiveModes } from '../../catalog/liveModes.js'

test('the Adventure Run card gets four playable modes, two of them Number Dash and Pattern Run', () => {
  const entry = withAdventureModes(getCatalogEntry('adventure-run'))
  assert.deepEqual(entry.modes.map((mode) => mode.id), ['multiplication-hop', 'letter-hop', 'number-dash', 'pattern-run'])
  assert.equal(playableModes(entry).length, 4)
  assert.ok(entry.modes.every((mode) => !mode.comingSoon && mode.gameId === 'bouncy-hop'))
  for (const mode of entry.modes) {
    const track = new URLSearchParams(mode.search).get('track')
    assert.ok(Object.hasOwn(TRACKS, track), `${mode.id} opens a real track (${track})`)
    assert.ok(mode.title.en && mode.title.bn && mode.learn.en && mode.learn.bn && mode.ages)
  }
  assert.equal(new URLSearchParams(entry.modes[2].search).get('track'), 'dash')
  assert.equal(new URLSearchParams(entry.modes[3].search).get('track'), 'patterns')
})

test('only the Adventure Run card changes; the stored catalogue entry is not edited', () => {
  const stored = getCatalogEntry('adventure-run')
  withAdventureModes(stored)
  assert.equal(stored.modes.filter((mode) => mode.comingSoon).length, 2, 'learningCatalog.js (protected) still lists them as coming soon')
  const other = getCatalogEntry('math-master')
  assert.equal(withAdventureModes(other), other)
  assert.equal(withLiveModes(other), other)
  assert.equal(withLiveModes(getCatalogEntry('adventure-run')).modes.length, 4)
  assert.equal(withLiveModes(getCatalogEntry('pro-coder')).modes.length > 1, true, 'the course modes are still added')
})

test('the card and the game use the same game id', () => {
  const registry = readFileSync(new URL('../registry.js', import.meta.url), 'utf8')
  assert.match(registry, /id: 'bouncy-hop'/)
})
