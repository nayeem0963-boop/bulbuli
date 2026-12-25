import { test } from 'node:test'
import assert from 'node:assert/strict'
import { COMMAND_HANDBOOK } from './handbook.js'

test('handbook entries are unique, searchable, safety-classified, and explain their effects', () => {
  const ids = COMMAND_HANDBOOK.map((entry) => entry.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(COMMAND_HANDBOOK.some((entry) => entry.platform.includes('PowerShell')))
  assert.ok(COMMAND_HANDBOOK.some((entry) => entry.platform.includes('Git Bash')))
  for (const entry of COMMAND_HANDBOOK) {
    assert.ok(entry.command)
    assert.ok(entry.platform)
    assert.ok([
      'Read-only inspection',
      'Local modification',
      'Remote operation',
      'Potentially destructive',
    ].includes(entry.classification))
    assert.ok(entry.explanation)
    assert.ok(entry.prerequisites)
    assert.ok(entry.consequence)
    assert.ok(entry.safety)
  }
})
