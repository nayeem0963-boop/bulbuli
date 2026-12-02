import test from 'node:test'
import assert from 'node:assert/strict'
import { mochiVoice } from './mochiVoice.js'

const withVoices = (voices, run) => {
  globalThis.window = { speechSynthesis: { getVoices: () => voices } }
  try { return run() } finally { delete globalThis.window }
}
const v = (name, lang, localService = true) => ({ name, lang, localService })

test('Mochi prefers a female-named voice in the language', () => {
  const voices = [v('Microsoft David', 'en-US'), v('Microsoft Zira', 'en-US'), v('Google Deutsch', 'de-DE')]
  assert.equal(withVoices(voices, () => mochiVoice('en')).name, 'Microsoft Zira')
})

test('"Female" in a name counts as female even though it contains "male"', () => {
  const voices = [v('Google UK English Male', 'en-GB'), v('Google UK English Female', 'en-GB')]
  assert.equal(withVoices(voices, () => mochiVoice('en')).name, 'Google UK English Female')
})

test('Bangla picks a female Bangla voice; otherwise any voice for the language; otherwise none', () => {
  assert.equal(withVoices([v('Microsoft Pradeep', 'bn-IN'), v('Microsoft Tanishaa', 'bn-IN')], () => mochiVoice('bn')).name, 'Microsoft Tanishaa')
  assert.equal(withVoices([v('Some Voice', 'bn-BD')], () => mochiVoice('bn')).name, 'Some Voice')
  assert.equal(withVoices([v('Microsoft Zira', 'en-US')], () => mochiVoice('bn')), undefined)
  assert.equal(mochiVoice('en'), undefined)
})
