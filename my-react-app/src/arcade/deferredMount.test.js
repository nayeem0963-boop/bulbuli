import test from 'node:test'
import assert from 'node:assert/strict'
import { shouldSkipHeavyArt } from './deferredMount.js'

test('heavy art is skipped on Data Saver and 2G-class connections only', () => {
  assert.equal(shouldSkipHeavyArt(undefined), false)
  assert.equal(shouldSkipHeavyArt({}), false)
  assert.equal(shouldSkipHeavyArt({ effectiveType: '4g' }), false)
  assert.equal(shouldSkipHeavyArt({ effectiveType: '3g' }), false)
  assert.equal(shouldSkipHeavyArt({ saveData: true, effectiveType: '4g' }), true)
  assert.equal(shouldSkipHeavyArt({ effectiveType: '2g' }), true)
  assert.equal(shouldSkipHeavyArt({ effectiveType: 'slow-2g' }), true)
})
