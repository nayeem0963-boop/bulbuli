import test from 'node:test'
import assert from 'node:assert/strict'
import { LEGAL_CONTENT } from './content.js'
import { LEGAL_LINK_LABELS, LEGAL_PATHS } from './links.js'

const shape = (page) => page.sections.map(([, lines]) => lines.length)
const text = (page) => page.sections.map(([, lines]) => lines.join(' ')).join(' ')

test('every draft page exists in both languages with the same structure', () => {
  for (const path of LEGAL_PATHS) {
    for (const enabled of [false, true]) {
      const [en, bn] = ['en', 'bn'].map((language) => LEGAL_CONTENT[language].pages[path.slice(1)](enabled))
      assert.deepEqual(shape(en), shape(bn), path)
      // every "owner to provide" gap is marked in both languages
      assert.equal(text(en).split('[[').length, text(bn).split('[[').length, path)
      assert.ok(text(en).includes('[['), path)
    }
    assert.ok(LEGAL_LINK_LABELS.en.pages[path] && LEGAL_LINK_LABELS.bn.pages[path])
  }
})

test('drafts are labelled, claim no compliance, and describe deletion as the build has it', () => {
  const all = JSON.stringify(['privacy', 'terms', 'parents'].map((name) => LEGAL_CONTENT.en.pages[name](false)))
  assert.doesNotMatch(all, /compliant|complies|COPPA|GDPR|certified/i)
  assert.match(LEGAL_CONTENT.en.draft, /DRAFT/)
  assert.match(text(LEGAL_CONTENT.en.pages.parents(false)), /no delete button/)
  assert.match(text(LEGAL_CONTENT.en.pages.parents(true)), /type DELETE/)
})
