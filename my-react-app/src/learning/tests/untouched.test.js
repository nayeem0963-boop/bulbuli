// Preserves the shared account, XP and active-game modules against the cleanup-approved baseline.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { REPO_ROOT } from './importGraph.js'

test('every protected shared file matches the Phase 3.1 release-preparation baseline', () => {
  const manifest = readFileSync(resolve(REPO_ROOT, 'docs/qa/phase-3-1-untouched.sha256'), 'utf8').split(/\r?\n/).filter(Boolean)
  assert.ok(manifest.length > 75)
  const changed = []
  for (const line of manifest) {
    const [hash, ...rest] = line.split(/\s+/)
    const file = rest.join(' ').replace(/^\*/, '')
    const path = resolve(REPO_ROOT, file)
    if (!existsSync(path)) { changed.push(`${file} (missing)`); continue }
    const canonicalText = readFileSync(path, 'utf8').replace(/\r\n/g, '\n')
    const actual = createHash('sha256').update(canonicalText).digest('hex')
    if (actual !== hash) changed.push(file)
  }
  assert.deepEqual(changed, [])
})
