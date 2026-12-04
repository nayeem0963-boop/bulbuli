import { useEffect, useRef, useState } from 'react'
import { playToySound } from '../utils/toyAudio.js'
import { pageRewards } from './roboStudioLogic.js'
import {
  MAX_PAGE_ITEMS, MAX_TEXT_LENGTH, WEB_MISSIONS, botReply, editBlock, highlightHtml, makeBlock, missionProgress, moveBlock, pageHtml,
  removeBlock, starsFor, withBlock,
} from './webBotLogic.js'

/** Words for the builder's new parts (the old labels, like "Safe preview", come from the hub's own copy as `t`). */
const WORDS = {
  en: {
    modeMissions: 'Missions', modeFree: 'Free Build', mode: 'Mode',
    mission: 'Mission', goal: 'Goal', hint: 'Show a hint', noMoreHints: 'No more hints', next: 'Next mission', again: 'Play again', restart: 'Start over',
    done: 'Mission complete!', xp: (n) => `+${n} XP`, noXp: 'XP already earned', stars: (n) => `${n} of 3 stars`,
    missions: {
      hello: { title: 'Say hello', goal: 'Give your bot page a big title.', steps: ['Add an <h1> with words'], hints: ['Pick <h1>, type a title like "Hello!", then press Add to page.'] },
      intro: {
        title: 'Introduce your bot', goal: 'Add a title, then a line under it.',
        steps: ['Add an <h1> with words', 'Add a <p> with words', 'Put the <p> under the <h1>'],
        hints: ['Pick <h1> and add a title first.', 'Now pick <p> and write one line about your bot.', 'Use the ↑ ↓ arrows so the paragraph comes after the heading.'],
      },
      click: {
        title: 'Make it clickable', goal: 'Build a page with a title, a line and a button, then click the button.',
        steps: ['Add an <h1>', 'Add a <p>', 'Add a <button>', 'Click your button in the Safe preview'],
        hints: ['Add a title with <h1>.', 'Add a line with <p>.', 'Add a button with <button> and a label like "Wave".', 'Press your new button inside the Safe preview and watch the bot!'],
      },
      order: {
        title: 'Put it in order', goal: 'Rename the bot, then order the blocks: heading, line, button.',
        steps: ['Change the heading text', 'Heading goes first', 'Paragraph goes second', 'Button goes last'],
        hints: ['Edit the text of the <h1> block. Give your bot a name!', 'Use the ↑ arrow on the <h1> block until it is first.', 'The <p> block should be in the middle.', 'Use the ↓ arrow on the <button> block until it is last.'],
      },
    },
    tips: { h1: 'Main heading: the big title of the page.', p: 'Paragraph: a normal line of text.', button: 'Button: something the player can click.' },
    block: 'Your blocks', blockText: (n) => `Text of block ${n}`, up: 'Move up', down: 'Move down',
    placeholder: 'Your words…', empty: 'Empty',
    botName: 'Web bot', botSleep: 'Click a button on the page to wake me up!',
    bot: {
      greet: (h) => `${h || 'Hello'}! 👋`,
      click: (_h, b) => `Beep boop! You clicked “${b}”!`,
      thanks: () => 'Thanks for clicking! I love HTML. 💙',
      dance: () => 'Click again and I will dance! 🎶',
    },
    copy: 'Copy HTML', copied: 'Copied!', copyFailed: 'Select the code and copy it.', htmlHint: 'The code your page is made of',
    toggleLabel: 'Page tools',
  },
  bn: {
    modeMissions: 'মিশন', modeFree: 'ফ্রি বিল্ড', mode: 'মোড',
    mission: 'মিশন', goal: 'লক্ষ্য', hint: 'ইঙ্গিত দেখাও', noMoreHints: 'আর ইঙ্গিত নেই', next: 'পরের মিশন', again: 'আবার খেলো', restart: 'নতুন করে শুরু',
    done: 'মিশন সম্পূর্ণ!', xp: (n) => `+${n} XP`, noXp: 'XP আগেই পাওয়া হয়েছে', stars: (n) => `৩টির মধ্যে ${n}টি তারা`,
    missions: {
      hello: { title: 'হ্যালো বলো', goal: 'তোমার বট পাতায় একটি বড় শিরোনাম দাও।', steps: ['লেখাসহ একটি <h1> যোগ করো'], hints: ['<h1> বেছে "Hello!" এর মতো শিরোনাম লিখে “পাতায় যোগ করো” চাপো।'] },
      intro: {
        title: 'তোমার বটের পরিচয়', goal: 'একটি শিরোনাম, তার নিচে একটি লাইন যোগ করো।',
        steps: ['লেখাসহ একটি <h1> যোগ করো', 'লেখাসহ একটি <p> যোগ করো', '<p> কে <h1> এর নিচে রাখো'],
        hints: ['আগে <h1> বেছে শিরোনাম যোগ করো।', 'এবার <p> বেছে বটের সম্পর্কে এক লাইন লেখো।', '↑ ↓ তীর দিয়ে অনুচ্ছেদটি শিরোনামের পরে আনো।'],
      },
      click: {
        title: 'ক্লিক করার মতো বানাও', goal: 'শিরোনাম, একটি লাইন আর একটি বোতাম বানাও, তারপর বোতামে ক্লিক করো।',
        steps: ['একটি <h1> যোগ করো', 'একটি <p> যোগ করো', 'একটি <button> যোগ করো', 'নিরাপদ প্রিভিউতে তোমার বোতামে ক্লিক করো'],
        hints: ['<h1> দিয়ে শিরোনাম যোগ করো।', '<p> দিয়ে একটি লাইন যোগ করো।', '<button> আর “Wave” এর মতো নাম দিয়ে বোতাম যোগ করো।', 'নিরাপদ প্রিভিউতে বোতাম চেপে বটকে দেখো!'],
      },
      order: {
        title: 'ঠিক ক্রমে সাজাও', goal: 'বটের নাম দাও, তারপর সাজাও: শিরোনাম, লাইন, বোতাম।',
        steps: ['শিরোনামের লেখা বদলাও', 'শিরোনাম প্রথমে', 'অনুচ্ছেদ দ্বিতীয়', 'বোতাম শেষে'],
        hints: ['<h1> ব্লকের লেখা বদলাও। বটের একটা নাম দাও!', '<h1> ব্লকের ↑ তীর চাপো যতক্ষণ না ওটা প্রথমে আসে।', '<p> ব্লক মাঝখানে থাকবে।', '<button> ব্লকের ↓ তীর চাপো যতক্ষণ না ওটা শেষে যায়।'],
      },
    },
    tips: { h1: 'প্রধান শিরোনাম: পাতার বড় নাম।', p: 'অনুচ্ছেদ: সাধারণ এক লাইন লেখা।', button: 'বোতাম: যেটা খেলোয়াড় ক্লিক করতে পারে।' },
    block: 'তোমার ব্লক', blockText: (n) => `${n} নম্বর ব্লকের লেখা`, up: 'ওপরে নাও', down: 'নিচে নাও',
    placeholder: 'তোমার লেখা…', empty: 'ফাঁকা',
    botName: 'ওয়েব বট', botSleep: 'আমাকে জাগাতে পাতার কোনো বোতামে ক্লিক করো!',
    bot: {
      greet: (h) => `${h || 'হ্যালো'}! 👋`,
      click: (_h, b) => `বিপ বুপ! তুমি “${b}” চেপেছ!`,
      thanks: () => 'ক্লিক করার জন্য ধন্যবাদ! HTML আমার খুব ভালো লাগে। 💙',
      dance: () => 'আবার ক্লিক করো, আমি নাচব! 🎶',
    },
    copy: 'HTML কপি করো', copied: 'কপি হয়েছে!', copyFailed: 'কোডটি বেছে নিয়ে কপি করো।', htmlHint: 'তোমার পাতার কোড',
    toggleLabel: 'পাতার সরঞ্জাম',
  },
}

const TAGS = ['h1', 'p', 'button']

/** Copies text; returns true on success. Falls back to a hidden textarea where the Clipboard API is missing. */
async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch { /* fall through to the old way */ }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  } catch {
    return false
  }
}

/**
 * HTML & Web Bot Builder: missions and Free Build, one preview, a block editor and the formatted HTML.
 * Props: `t` (the hub's copy for the old labels), `language`, `awardOnce(key, xp)` (returns true when the XP was paid now),
 * `stars` (saved best stars per mission) and `onStars(id, stars)`.
 */
export default function WebBotBuilder({ t, language = 'en', awardOnce, stars = {}, onStars }) {
  const w = WORDS[language] ?? WORDS.en
  const [mode, setMode] = useState('missions') // 'missions' | 'free'
  const [missionIndex, setMissionIndex] = useState(0)
  const [missionItems, setMissionItems] = useState([])
  const [freeItems, setFreeItems] = useState([])
  const [tag, setTag] = useState('h1')
  const [text, setText] = useState('Hello, Bulbuli!')
  const [clicked, setClicked] = useState(false) // a preview button was clicked in this mission
  const [hints, setHints] = useState(0) // hints shown in this mission
  const [result, setResult] = useState(null) // { stars, xp } once the mission is complete
  const [status, setStatus] = useState('')
  const [botState, setBotState] = useState({ clicks: 0, key: null, mood: 'idle', heading: '', button: '' })
  const [copyState, setCopyState] = useState('idle') // 'idle' | 'copied' | 'failed'
  const copyTimer = useRef(null)

  const mission = WEB_MISSIONS[missionIndex]
  const missionWords = w.missions[mission.id]
  const missions = mode === 'missions'
  const items = missions ? missionItems : freeItems
  const progress = missionProgress(mission, missionItems, { clicked })
  const html = pageHtml(items)

  useEffect(() => () => clearTimeout(copyTimer.current), [])

  /** Applies a new page. In a mission, checks whether it is now complete and pays the XP once. */
  const commit = (nextItems, nextClicked = clicked) => {
    if (!missions) {
      setFreeItems(nextItems)
      pageRewards(nextItems).forEach((reward) => awardOnce(reward.key, reward.xp)) // the original page XP, paid once
      return
    }
    setMissionItems(nextItems)
    if (result) return
    if (missionProgress(mission, nextItems, { clicked: nextClicked }).done) {
      const earned = starsFor(hints)
      const paid = awardOnce(`web-mission-${mission.id}`, mission.xp)
      setResult({ stars: earned, xp: paid ? mission.xp : 0 })
      onStars?.(mission.id, earned)
      playToySound('chime')
    }
  }

  const startMission = (index) => {
    const next = WEB_MISSIONS[index]
    setMissionIndex(index)
    setMissionItems(next.starter.map((block) => makeBlock(block.tag, block.text)))
    setClicked(false)
    setHints(0)
    setResult(null)
    setStatus('')
    setBotState({ clicks: 0, key: null, mood: 'idle', heading: '', button: '' })
  }

  const chooseMode = (value) => {
    setMode(value)
    setStatus('')
    setBotState({ clicks: 0, key: null, mood: 'idle', heading: '', button: '' })
    if (value === 'missions' && missionItems.length === 0 && !result) startMission(missionIndex)
  }

  const add = (event) => {
    event.preventDefault()
    if (!text.trim()) return
    if (items.length >= MAX_PAGE_ITEMS) { setStatus(t.maxBlocks); return }
    commit(withBlock(items, tag, text))
    setStatus(t.pageAdded)
    playToySound('chime')
  }

  const clear = () => {
    commit([])
    setStatus('')
  }

  /** A button inside Safe preview was clicked: the bot answers from a fixed list. Only text is shown, nothing is run. */
  const clickPreviewButton = (item) => {
    const reply = botReply(botState.clicks)
    const heading = items.find((entry) => entry.tag === 'h1' && entry.text.trim())?.text.trim() ?? ''
    setBotState({ clicks: botState.clicks + 1, key: reply.key, mood: reply.mood, heading, button: item.text.trim() || w.empty })
    setClicked(true)
    playToySound('pop')
    if (missions && !result) commit(items, true)
  }

  const showHint = () => {
    if (hints >= mission.steps.length) return
    setHints(hints + 1)
  }

  const copy = async () => {
    const ok = await copyText(html)
    setCopyState(ok ? 'copied' : 'failed')
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopyState('idle'), 2200)
  }

  // the hint is for the first step that is not done yet, so it follows the player's progress
  const hintText = hints > 0 && progress.nextStep >= 0 ? missionWords.hints[progress.nextStep] : null
  const botLine = botState.key ? w.bot[botState.key](botState.heading, botState.button) : w.botSleep

  return (
    <div className="robo-tool-card wb">
      <h2>{t.web}</h2>

      <div className="wb-modes" role="radiogroup" aria-label={w.mode}>
        {[['missions', w.modeMissions], ['free', w.modeFree]].map(([value, label]) => (
          <button key={value} type="button" role="radio" aria-checked={mode === value} className={`wb-mode${mode === value ? ' is-on' : ''}`} onClick={() => chooseMode(value)}>
            {label}
          </button>
        ))}
      </div>

      {missions && (
        <section className="wb-mission" aria-label={w.mission}>
          <div className="wb-mission-tabs">
            {WEB_MISSIONS.map((entry, index) => (
              <button
                key={entry.id}
                type="button"
                className={`wb-chip${index === missionIndex ? ' is-on' : ''}`}
                aria-current={index === missionIndex ? 'step' : undefined}
                aria-label={`${w.mission} ${index + 1}${stars[entry.id] ? `, ${w.stars(stars[entry.id])}` : ''}`}
                onClick={() => startMission(index)}
              >
                {index + 1}{stars[entry.id] ? <span aria-hidden="true"> {'★'.repeat(stars[entry.id])}</span> : null}
              </button>
            ))}
          </div>
          <h3>{w.mission} {missionIndex + 1}: {missionWords.title}</h3>
          <p>{missionWords.goal}</p>
          <ul className="wb-steps">
            {progress.steps.map((step, index) => (
              <li key={step.id} className={step.ok ? 'is-ok' : ''}>
                <span aria-hidden="true">{step.ok ? '✅' : '⬜'}</span> <code>{missionWords.steps[index]}</code>
                <span className="wb-sr"> {step.ok ? '(done)' : '(to do)'}</span>
              </li>
            ))}
          </ul>
          {hintText && <p className="wb-hint" role="note">💡 {hintText}</p>}
          {result ? (
            <div className="wb-win" role="status">
              <strong>{'⭐'.repeat(result.stars)} {w.done}</strong>
              <span>{result.xp ? w.xp(result.xp) : w.noXp} · {w.stars(result.stars)}</span>
              {missionIndex < WEB_MISSIONS.length - 1
                ? <button type="button" className="wb-btn is-add" onClick={() => startMission(missionIndex + 1)}>{w.next}</button>
                : <button type="button" className="wb-btn is-add" onClick={() => startMission(0)}>{w.again}</button>}
            </div>
          ) : (
            <div className="wb-row">
              <button type="button" className="wb-btn is-ghost" onClick={showHint} disabled={hints >= mission.steps.length}>
                {hints >= mission.steps.length ? w.noMoreHints : w.hint}
              </button>
              <button type="button" className="wb-btn is-ghost" onClick={() => startMission(missionIndex)}>{w.restart}</button>
            </div>
          )}
        </section>
      )}

      <form className="wb-form" onSubmit={add} aria-label={w.toggleLabel}>
        <label>{t.tag}
          <select value={tag} onChange={(event) => setTag(event.target.value)}>
            {TAGS.map((name) => <option key={name} value={name}>{`<${name}>`}</option>)}
          </select>
        </label>
        <p className="wb-tip" aria-live="polite">💡 {w.tips[tag]}</p>
        <label>{t.text}
          <input maxLength={MAX_TEXT_LENGTH} value={text} placeholder={w.placeholder} onChange={(event) => setText(event.target.value)} />
        </label>
        <div className="wb-row">
          <button type="submit" className="wb-btn is-add" disabled={!text.trim() || items.length >= MAX_PAGE_ITEMS}>{t.addToPage}</button>
          <button type="button" className="wb-btn is-clear" disabled={!items.length} onClick={clear}>{t.clearPage}</button>
        </div>
      </form>

      {items.length > 0 && (
        <section aria-label={w.block}>
          <h3 className="wb-h">{w.block}</h3>
          <ul className="wb-blocks">
            {items.map((item, index) => (
              <li key={item.id} className="wb-block">
                <code className="wb-tag">{`<${item.tag}>`}</code>
                <input
                  value={item.text}
                  maxLength={MAX_TEXT_LENGTH}
                  aria-label={w.blockText(index + 1)}
                  onChange={(event) => commit(editBlock(items, item.id, event.target.value))}
                />
                <button type="button" className="wb-icon" aria-label={`${w.up}: ${index + 1}`} disabled={index === 0} onClick={() => commit(moveBlock(items, item.id, -1))}>↑</button>
                <button type="button" className="wb-icon" aria-label={`${w.down}: ${index + 1}`} disabled={index === items.length - 1} onClick={() => commit(moveBlock(items, item.id, 1))}>↓</button>
                <button type="button" className="wb-icon is-x" aria-label={`${t.removeItem}: ${item.text || w.empty}`} onClick={() => commit(removeBlock(items, item.id))}>×</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Safe preview: the blocks are drawn as React elements, so the words are always plain text */}
      <div className="wb-browser">
        <div className="wb-browser-bar"><strong>{t.preview}</strong></div>
        <div className="wb-page">
          {items.length === 0 && <small>{t.pageEmpty}</small>}
          {items.map((item) => {
            const label = item.text || w.empty
            if (item.tag === 'h1') return <h3 key={item.id} className="wb-h1">{label}</h3>
            if (item.tag === 'p') return <p key={item.id} className="wb-p">{label}</p>
            return <button key={item.id} type="button" className="wb-page-button" onClick={() => clickPreviewButton(item)}>{label}</button>
          })}
        </div>
        <div className={`wb-bot is-${botState.mood}`}>
          <span className="wb-bot-face" aria-hidden="true">🤖</span>
          <p className="wb-bubble" role="status" aria-live="polite"><span className="wb-sr">{w.botName}: </span>{botLine}</p>
        </div>
      </div>

      <div className="wb-code" aria-label={t.pageCode}>
        <div className="wb-code-head">
          <strong>{t.pageCode}</strong>
          <button type="button" className={`wb-btn is-copy${copyState === 'copied' ? ' is-done' : ''}`} onClick={copy}>
            {copyState === 'copied' ? `✓ ${w.copied}` : `📋 ${w.copy}`}
          </button>
        </div>
        <pre><code>{highlightHtml(html).map((line, row) => (
          <span key={row} className="wb-line">{line.map((token, col) => <span key={col} className={`tok-${token.type}`}>{token.value}</span>)}{'\n'}</span>
        ))}</code></pre>
        <p className="wb-sr" role="status" aria-live="polite">{copyState === 'copied' ? w.copied : ''}</p>
        {copyState === 'failed' && <p className="wb-hint">{w.copyFailed}</p>}
      </div>

      {status && <p className="robo-status" role="status">{status}</p>}
    </div>
  )
}
