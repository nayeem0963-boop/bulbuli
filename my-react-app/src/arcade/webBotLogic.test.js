import assert from 'node:assert/strict'
import test from 'node:test'
import {
  MAX_PAGE_ITEMS, WEB_MISSIONS, botReply, editBlock, highlightHtml, makeBlock, missionProgress, moveBlock, pageHtml, removeBlock, starsFor, withBlock,
} from './webBotLogic.js'

const page = (...pairs) => pairs.map(([tag, text]) => makeBlock(tag, text))
const mission = (id) => WEB_MISSIONS.find((entry) => entry.id === id)

test('mission 1 needs a heading with words', () => {
  assert.equal(missionProgress(mission('hello'), []).done, false)
  assert.equal(missionProgress(mission('hello'), page(['h1', '   '])).done, false)
  assert.equal(missionProgress(mission('hello'), page(['p', 'hi'])).done, false)
  assert.equal(missionProgress(mission('hello'), page(['h1', 'Hi'])).done, true)
})

test('mission 2 needs the paragraph after the heading', () => {
  const m = mission('intro')
  assert.equal(missionProgress(m, page(['p', 'a'], ['h1', 'b'])).done, false)
  assert.equal(missionProgress(m, page(['h1', 'b'], ['p', 'a'])).done, true)
  assert.deepEqual(missionProgress(m, page(['h1', 'b'])).steps.map((s) => s.ok), [true, false, false])
  assert.equal(missionProgress(m, page(['h1', 'b'])).nextStep, 1)
})

test('mission 3 also needs a click on a preview button', () => {
  const items = page(['h1', 'Hi'], ['p', 'x'], ['button', 'Go'])
  assert.equal(missionProgress(mission('click'), items).done, false)
  assert.equal(missionProgress(mission('click'), items, { clicked: true }).done, true)
})

test('mission 4 starts scrambled and is solved by renaming and reordering', () => {
  const m = mission('order')
  let items = m.starter.map((block) => makeBlock(block.tag, block.text))
  assert.equal(missionProgress(m, items).done, false)
  items = moveBlock(items, items[0].id, 1) // button down: h1, button, p
  items = moveBlock(items, items[1].id, 1) // button last
  assert.deepEqual(items.map((i) => i.tag), ['h1', 'p', 'button'])
  assert.equal(missionProgress(m, items).done, false, 'the heading must be renamed too')
  items = editBlock(items, items[0].id, 'Robo Rex')
  assert.equal(missionProgress(m, items).done, true)
})

test('stars depend on hints used', () => {
  assert.deepEqual([0, 1, 2, 3, 9].map(starsFor), [3, 2, 2, 1, 1])
})

test('blocks can be added, moved, edited and removed, with limits', () => {
  let items = []
  items = withBlock(items, 'h1', '  Hello  ')
  items = withBlock(items, 'p', 'x'.repeat(80))
  assert.equal(items[0].text, 'Hello')
  assert.equal(items[1].text.length, 48)
  assert.equal(withBlock(items, 'p', '   '), items)
  for (let i = 0; i < 10; i += 1) items = withBlock(items, 'button', 'Go')
  assert.equal(items.length, MAX_PAGE_ITEMS)

  const [a, b] = items
  assert.deepEqual(moveBlock(items, a.id, 1).slice(0, 2).map((i) => i.id), [b.id, a.id])
  assert.equal(moveBlock(items, a.id, -1), items)
  assert.equal(moveBlock(items, items[items.length - 1].id, 1), items)
  assert.equal(moveBlock(items, 'nope', 1), items)
  assert.equal(editBlock(items, a.id, 'New')[0].text, 'New')
  assert.equal(removeBlock(items, a.id).length, MAX_PAGE_ITEMS - 1)
  assert.equal(makeBlock('script', 'x').tag, 'p', 'only the three allowed tags exist')
})

test('the bot answers every click with a fixed key, cycling', () => {
  const keys = [0, 1, 2, 3, 4].map((n) => botReply(n).key)
  assert.deepEqual(keys, ['greet', 'click', 'thanks', 'dance', 'greet'])
  assert.equal(botReply(-3).key, 'greet')
  assert.ok(['wave', 'happy'].includes(botReply(1).mood))
})

test('the highlighter splits tags from text and never parses text as markup', () => {
  const html = pageHtml([{ id: 'a', tag: 'h1', text: '<img src=x onerror=alert(1)>' }, { id: 'b', tag: 'p', text: 'Hi' }])
  const lines = highlightHtml(html)
  assert.equal(lines.length, 4)
  assert.deepEqual(lines[1].map((t) => t.type), ['text', 'punct', 'tag', 'punct', 'text', 'punct', 'tag', 'punct'])
  // the escaped text stays one text token, with its entities, so nothing in it can become an element
  assert.equal(lines[1][4].value, '&lt;img src=x onerror=alert(1)&gt;')
  assert.equal(lines.flat().filter((t) => t.type === 'tag').map((t) => t.value).join(','), 'body,h1,h1,p,p,body')
  assert.equal(lines.map((line) => line.map((t) => t.value).join('')).join('\n'), html)
})
