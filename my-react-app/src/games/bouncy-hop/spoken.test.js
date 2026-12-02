import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spokenExplain, spokenLabel, spokenPrompt } from './spoken.js'
import { MODE_IDS, createRun } from './engine.js'
import { BOUNCY_HOP_TEXT } from './text.js'
import { SPOKEN_HELP_KEY, readSpokenHelp, saveSpokenHelp } from '../../arcade/spokenHelp.js'

test('questions are read as spoken questions, in English', () => {
  assert.equal(spokenPrompt('7 + ? = 10'), '7 plus what equals 10?')
  assert.equal(spokenPrompt('6 + 6 = ?'), '6 plus 6 equals what?')
  assert.equal(spokenPrompt('4, 8, 12, ?'), '4, 8, 12. What number comes next?')
  assert.equal(spokenPrompt('■ ▲ ▲ ■ ▲ ?'), 'square, triangle, triangle, square, triangle. Which shape comes next?')
  assert.equal(spokenPrompt(''), '')
  assert.equal(spokenPrompt(null), '')
})

test('questions are read in Bangla with Bangla digits and shape names', () => {
  assert.equal(spokenPrompt('7 + ? = 10', 'bn'), '৭ এর সাথে কত যোগ করলে ১০ হয়?')
  assert.equal(spokenPrompt('6 + 6 = ?', 'bn'), '৬ যোগ ৬ কত?')
  assert.match(spokenPrompt('4, 8, 12, ?', 'bn'), /^৪, ৮, ১২।/)
  assert.match(spokenPrompt('● ■ ● ?', 'bn'), /^বৃত্ত, বর্গ, বৃত্ত।/)
})

test('the working-out after a mistake and tile labels become words', () => {
  assert.equal(spokenExplain('9 + 1 = 10'), '9 plus 1 equals 10')
  assert.equal(spokenExplain('9 + 1 = 10', 'bn'), '৯ যোগ ১ সমান ১০')
  assert.equal(spokenExplain('0, 4, 8, 12'), '0, 4, 8, 12')
  assert.equal(spokenExplain('■ ▲ ▲ ■ ▲ ▲'), 'square, triangle, triangle, square, triangle, triangle')
  assert.equal(spokenLabel('▲'), 'triangle')
  assert.equal(spokenLabel('▲', 'bn'), 'ত্রিভুজ')
  assert.equal(spokenLabel('12', 'bn'), '১২')
  assert.equal(spokenLabel('E'), 'E')
})

test('every question and working-out the game can make has a spoken form with no symbols left in it', () => {
  for (const mode of ['bonds10', 'bonds20', 'doubles', 'nextTerm', 'growing', 'shapes']) {
    for (let seed = 1; seed <= 25; seed += 1) {
      for (const row of createRun({ seed, mode }).rows.slice(1, 20)) {
        for (const language of ['en', 'bn']) {
          const question = spokenPrompt(row.prompt, language)
          assert.ok(question.length > 8, `${mode} ${row.prompt}`)
          assert.doesNotMatch(question, /[+=●■▲]/, 'no symbols left')
          assert.doesNotMatch(spokenExplain(row.explain, language), /[+=●■▲]/)
        }
      }
    }
  }
})

test('every target has a spoken line in both languages, and the new help texts exist', () => {
  for (const language of ['en', 'bn']) {
    const text = BOUNCY_HOP_TEXT[language]
    for (const mode of MODE_IDS) assert.ok(text.modes[mode].say?.length > 5, `${language} ${mode} has a spoken line`)
    for (const key of ['hear', 'spokenHelp', 'readQuestion', 'noVoice', 'speakHow']) assert.ok(text[key], `${language} ${key}`)
  }
})

test('the spoken-help choice is shared with the lessons, remembered, and on by default', () => {
  const data = new Map()
  globalThis.localStorage = { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }
  try {
    assert.equal(SPOKEN_HELP_KEY, 'bulbuli-lesson-audio-feedback')
    assert.equal(readSpokenHelp(), true)
    saveSpokenHelp(false)
    assert.equal(data.get(SPOKEN_HELP_KEY), 'off')
    assert.equal(readSpokenHelp(), false)
    saveSpokenHelp(true)
    assert.equal(readSpokenHelp(), true)
  } finally {
    delete globalThis.localStorage
  }
})
