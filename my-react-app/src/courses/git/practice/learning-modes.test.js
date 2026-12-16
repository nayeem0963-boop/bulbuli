import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DEVELOPER_MISSIONS } from './missions.js'
import { TROUBLESHOOTING_CASES } from './troubleshooting.js'
import { WORKFLOW_CHALLENGES } from './workflows.js'

function assertDecisionSet(items, label) {
  const ids = new Set()
  for (const item of items) {
    assert.ok(item.id && !ids.has(item.id), `${label} ids should be present and unique`)
    ids.add(item.id)
    assert.ok(item.title, `${item.id} should have a title`)
    assert.ok(item.summary, `${item.id} should have a completion summary`)
    assert.ok(item.checkpoints?.length >= 2, `${item.id} should have multiple checkpoints`)
    for (const checkpoint of item.checkpoints) {
      assert.ok(checkpoint.question, `${item.id} checkpoints need a question`)
      assert.ok(checkpoint.hint, `${item.id} checkpoints need a hint`)
      assert.ok(checkpoint.options?.length >= 3, `${item.id} checkpoints need meaningful choices`)
      assert.equal(checkpoint.options.filter((option) => option.correct).length, 1, `${item.id} checkpoints should have one best answer`)
      for (const option of checkpoint.options) {
        assert.ok(option.text, `${item.id} options need text`)
        assert.ok(option.feedback, `${item.id} options need feedback`)
      }
    }
  }
}

test('troubleshooting covers the requested incidents and requires diagnosis before correction', () => {
  assert.equal(TROUBLESHOOTING_CASES.length, 13)
  assert.deepEqual(TROUBLESHOOTING_CASES.map((item) => item.id).sort(), [
    'agent-publish-status',
    'branch-ahead',
    'claude-path',
    'conflict-markers',
    'dirty-switch',
    'eaddrinuse',
    'large-history',
    'missing-dependencies',
    'npm-eperm',
    'remote-preview',
    'unresolved-conflicts',
    'vite-existing-process',
    'wrong-deploy-branch',
  ])
  assertDecisionSet(TROUBLESHOOTING_CASES, 'troubleshooting')
  for (const scenario of TROUBLESHOOTING_CASES) {
    assert.ok(scenario.facts?.length, `${scenario.id} should separate confirmed facts`)
    assert.ok(scenario.possibleCauses?.length, `${scenario.id} should label possible causes`)
    assert.match(scenario.checkpoints[0].title, /diagnos|inspect|verify|listener|inventory|trace|review|identify|investigate|locate|inspect|confirm/i)
  }
})

test('workflow challenges include objectives, starting states, and ordered practice checkpoints', () => {
  assert.equal(WORKFLOW_CHALLENGES.length, 6)
  assert.deepEqual(WORKFLOW_CHALLENGES.map((item) => item.id).sort(), [
    'ai-change-review',
    'history-migration',
    'local-server-recovery',
    'merge-resolution',
    'preview-branch',
    'production-release',
  ])
  assertDecisionSet(WORKFLOW_CHALLENGES, 'workflow')
  for (const workflow of WORKFLOW_CHALLENGES) {
    assert.ok(workflow.startingState, `${workflow.id} should describe its starting state`)
    assert.ok(workflow.objective, `${workflow.id} should define its objective`)
    assert.ok(workflow.successCriteria, `${workflow.id} should define success criteria`)
    assert.ok(workflow.checkpoints.length >= 4, `${workflow.id} should exercise a workflow rather than one action`)
  }
})

test('developer missions include resettable repository state and completion criteria', () => {
  assert.equal(DEVELOPER_MISSIONS.length, 8)
  assert.deepEqual(DEVELOPER_MISSIONS.map((item) => item.id).sort(), [
    'assistant-path',
    'dev-server-conflict',
    'game-preview-branch',
    'history-preserving-migration',
    'learning-platform-conflict',
    'oversized-game-repo',
    'review-ai-code',
    'tested-feature-release',
  ])
  assertDecisionSet(DEVELOPER_MISSIONS, 'mission')
  for (const mission of DEVELOPER_MISSIONS) {
    assert.ok(mission.repository, `${mission.id} should use a fictional repository`)
    assert.ok(mission.initialState?.branch, `${mission.id} should define an initial branch`)
    assert.ok(mission.initialState?.workingTree, `${mission.id} should define its working tree`)
    assert.ok(mission.initialState?.remote, `${mission.id} should define its remote state`)
    assert.ok(mission.initialState?.files?.length, `${mission.id} should identify project files`)
    assert.ok(mission.objective, `${mission.id} should state an objective`)
    assert.ok(mission.successCriteria, `${mission.id} should state success criteria`)
    assert.ok(mission.checkpoints.every((checkpoint) => checkpoint.after), `${mission.id} should model checkpoint progress`)
  }
})
