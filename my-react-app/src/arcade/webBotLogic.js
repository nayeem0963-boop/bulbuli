/**
 * Pure logic for the HTML & Web Bot Builder (no React): missions and their checks, editing and reordering blocks,
 * the bot's replies and a tiny syntax highlighter for the "Your HTML" box. Tested in webBotLogic.test.js.
 *
 * A page is a list of structured blocks `{ id, tag, text }`. Nothing here ever turns text into live HTML: the preview
 * renders the blocks as React elements (React escapes the text) and the HTML box shows the escaped source as text.
 */
import { MAX_PAGE_ITEMS, PAGE_TAGS, pageHtml } from './roboStudioLogic.js'

export { MAX_PAGE_ITEMS, PAGE_TAGS, pageHtml }
export const MAX_TEXT_LENGTH = 48

const filled = (item) => Boolean(item) && item.text.trim().length > 0
const firstOf = (items, tag) => items.find((item) => item.tag === tag && filled(item))
const indexOfTag = (items, tag) => items.findIndex((item) => item.tag === tag && filled(item))

/** Every check a mission step can use. `ctx.clicked`: a preview button was clicked. */
const CHECKS = {
  'has-h1': (items) => Boolean(firstOf(items, 'h1')),
  'has-p': (items) => Boolean(firstOf(items, 'p')),
  'has-button': (items) => Boolean(firstOf(items, 'button')),
  'p-after-h1': (items) => indexOfTag(items, 'h1') !== -1 && indexOfTag(items, 'p') > indexOfTag(items, 'h1'),
  clicked: (_items, ctx) => ctx.clicked === true,
  'h1-first': (items) => items[0]?.tag === 'h1' && filled(items[0]),
  'p-second': (items) => items[1]?.tag === 'p' && filled(items[1]),
  'button-last': (items) => items.length >= 3 && items[items.length - 1].tag === 'button' && filled(items[items.length - 1]),
  renamed: (items) => {
    const heading = firstOf(items, 'h1')
    return Boolean(heading) && heading.text.trim() !== 'My Bot'
  },
}

/**
 * The missions. `steps` are check ids (the labels and hints are in the component, per language: one hint per step, in order).
 * `starter` blocks are placed on the page when the mission starts. `xp` is paid once per mission.
 */
export const WEB_MISSIONS = [
  { id: 'hello', xp: 10, starter: [], steps: ['has-h1'] },
  { id: 'intro', xp: 10, starter: [], steps: ['has-h1', 'has-p', 'p-after-h1'] },
  { id: 'click', xp: 15, starter: [], steps: ['has-h1', 'has-p', 'has-button', 'clicked'] },
  {
    id: 'order',
    xp: 15,
    starter: [
      { tag: 'button', text: 'Wave hello' },
      { tag: 'h1', text: 'My Bot' },
      { tag: 'p', text: 'I am a friendly bot.' },
    ],
    steps: ['renamed', 'h1-first', 'p-second', 'button-last'],
  },
]

/** The mission's checklist for the current page: `{ steps: [{ id, ok }], done, nextStep }`. */
export function missionProgress(mission, items, ctx = {}) {
  const steps = mission.steps.map((id) => ({ id, ok: Boolean(CHECKS[id]?.(items, ctx)) }))
  return { steps, done: steps.every((step) => step.ok), nextStep: steps.findIndex((step) => !step.ok) }
}

/** 3 stars with no hints, 2 with one or two, 1 with more. */
export const starsFor = (hintsUsed) => (hintsUsed <= 0 ? 3 : hintsUsed <= 2 ? 2 : 1)

/* ---------- editing blocks ---------- */

let blockCounter = 0
/** A new block with a fresh id (the text is trimmed and cut to the allowed length). */
export function makeBlock(tag, text) {
  blockCounter += 1
  return {
    id: `block-${blockCounter}`,
    tag: PAGE_TAGS.includes(tag) ? tag : 'p',
    text: String(text ?? '').slice(0, MAX_TEXT_LENGTH),
  }
}

export const withBlock = (items, tag, text) => (
  items.length >= MAX_PAGE_ITEMS || !String(text ?? '').trim() ? items : [...items, makeBlock(tag, String(text).trim())]
)

/** Moves a block up (-1) or down (+1); at the ends nothing changes. */
export function moveBlock(items, id, delta) {
  const from = items.findIndex((item) => item.id === id)
  const to = from + delta
  if (from === -1 || to < 0 || to >= items.length) return items
  const next = [...items]
  ;[next[from], next[to]] = [next[to], next[from]]
  return next
}

export const editBlock = (items, id, text) => items.map((item) => (
  item.id === id ? { ...item, text: String(text ?? '').slice(0, MAX_TEXT_LENGTH) } : item
))

export const removeBlock = (items, id) => items.filter((item) => item.id !== id)

/* ---------- the bot in Safe preview ---------- */

/**
 * The bot's reply to the nth click on a preview button, as a fixed key plus a mood. The component turns the key into a
 * friendly line (the heading and button text are only ever shown as text). Never executes anything the player typed.
 */
export const BOT_REPLIES = ['greet', 'click', 'thanks', 'dance']
export function botReply(clickCount) {
  const index = Math.max(0, clickCount) % BOT_REPLIES.length
  return { key: BOT_REPLIES[index], mood: index % 2 === 0 ? 'wave' : 'happy' }
}

/* ---------- Your HTML: a tiny highlighter ---------- */

const TAG = /(<\/?)([a-z][a-z0-9]*)(>)/g

/**
 * Splits the (already escaped, indented) page HTML into lines of tokens `{ type: 'punct' | 'tag' | 'text', value }`
 * so it can be coloured with plain spans. Text is never parsed as markup.
 */
export function highlightHtml(html) {
  return String(html).split('\n').map((line) => {
    const tokens = []
    let last = 0
    for (const match of line.matchAll(TAG)) {
      if (match.index > last) tokens.push({ type: 'text', value: line.slice(last, match.index) })
      tokens.push({ type: 'punct', value: match[1] }, { type: 'tag', value: match[2] }, { type: 'punct', value: match[3] })
      last = match.index + match[0].length
    }
    if (last < line.length) tokens.push({ type: 'text', value: line.slice(last) })
    return tokens
  })
}
