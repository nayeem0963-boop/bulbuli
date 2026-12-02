import test from 'node:test'
import assert from 'node:assert/strict'
import { LEVELS } from './levelsData.js'
import { checkWellFormed } from './htmlValidator.js'
import { spokenHtml } from './spokenHtml.js'

test('there are six levels in order, each with goals, unlocks and hints', () => {
  assert.deepEqual(LEVELS.map((level) => level.id), [1, 2, 3, 4, 5, 6])
  assert.deepEqual(LEVELS.slice(4).map((level) => level.title), ['Tables', 'Page Layout'])
  for (const level of LEVELS) {
    assert.ok(level.instructions && level.starterCode && level.hintText, `level ${level.id} has its texts`)
    for (const tag of level.targetTags) assert.ok(level['3dUnlocks'][tag], `level ${level.id}: ${tag} unlocks something`)
  }
})

test('every level\'s starter code is well formed (the player starts without syntax errors)', () => {
  for (const level of LEVELS) assert.deepEqual(checkWellFormed(level.starterCode).errors, [], `level ${level.id}`)
})

test('well-formed solutions for the new levels pass the tag check, and a missing close tag is caught', () => {
  const table = '<html><body><table><tr><th>Room</th><th>Size</th></tr><tr><td>Hall</td><td>Big</td></tr></table></body></html>'
  assert.deepEqual(checkWellFormed(table).errors, [])
  assert.deepEqual(['table', 'tr', 'th', 'td'].map((tag) => checkWellFormed(table).tagCounts?.[tag] ?? checkWellFormed(table).typedTags?.[tag]), [1, 2, 2, 2])
  const layout = '<html><body><header><h1>Hall</h1></header><nav><a href="x">Home</a></nav><main><p>Hi</p></main><footer>Bye</footer></body></html>'
  assert.deepEqual(checkWellFormed(layout).errors, [])
  assert.ok(checkWellFormed('<html><body><table><tr><td>x</td></table></body></html>').errors.length > 0)
})

test('the spoken form of a tag says words, not symbols', () => {
  assert.equal(spokenHtml('Open <html> and close </html>.'), 'Open html tag and close closing html tag.')
  assert.equal(spokenHtml('Add <li> items inside <ul>…'), 'Add l i tag items inside u l tag.')
  assert.equal(spokenHtml('Use <img src="a.png" alt="x"> now'), 'Use image tag now')
  assert.equal(spokenHtml('<a href="https://x.y">link</a>'), 'a tag link closing a tag')
  assert.equal(spokenHtml(null), '')
})

test('"the <img> tag" is not read as "image tag tag"', () => {
  assert.equal(spokenHtml('Use an <img> tag here.'), 'Use an image tag here.')
})
