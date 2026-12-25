import { test } from 'node:test'
import assert from 'node:assert/strict'
import { COMMAND_PRACTICE, checkCommandAnswer } from './commands.js'
import {
  classifyCommand,
  createSimulatorState,
  runSimulatedCommand,
} from './terminal.js'

function run(state, command) {
  return runSimulatedCommand(state, command)
}

test('command practice accepts only explicitly listed complete command forms', () => {
  const prompt = COMMAND_PRACTICE.find((item) => item.id === 'track-remote')
  assert.equal(checkCommandAnswer(prompt, 'git switch -t origin/pro-coder-2-preview').correct, true)
  assert.equal(checkCommandAnswer(prompt, 'git switch origin/pro-coder-2-preview').correct, false)
  assert.equal(checkCommandAnswer(prompt, 'echo git switch --track origin/pro-coder-2-preview').correct, false)
  assert.equal(checkCommandAnswer(prompt, 'git switch --track origin/other-branch').correct, false)
})

test('command practice collapses harmless spacing but does not change command meaning', () => {
  const prompt = COMMAND_PRACTICE.find((item) => item.id === 'stage-file')
  assert.equal(checkCommandAnswer(prompt, '  git   add   src/App.js  ').correct, true)
  assert.equal(checkCommandAnswer(prompt, 'git add .').correct, false)
  const commit = COMMAND_PRACTICE.find((item) => item.id === 'commit-staged')
  assert.equal(checkCommandAnswer(commit, 'git commit -m "Add  search panel"').correct, false)
})

test('starter repository status distinguishes staged, modified, untracked, ignored, and ahead', () => {
  const state = createSimulatorState()
  const result = run(state, 'git status')
  assert.match(result.output, /ahead of 'origin\/main' by 1 commit/)
  assert.match(result.output, /styles\.css/)
  assert.match(result.output, /src\/SearchPanel\.js/)
  assert.doesNotMatch(result.output, /\.env\.local/)
})

test('read-only commands do not stage changes and git diff does not include untracked files', () => {
  const state = createSimulatorState()
  assert.match(run(state, 'pwd').output, /^\/workspace\/flower-app$/)
  assert.match(run(state, 'git diff').output, /styles\.css/)
  assert.doesNotMatch(run(state, 'git diff').output, /SearchPanel/)
  assert.deepEqual(state.staging, {})
})

test('git add stages intended project changes but skips ignored files', () => {
  const state = createSimulatorState()
  assert.equal(run(state, 'git add .').ok, true)
  assert.ok(Object.hasOwn(state.staging, 'styles.css'))
  assert.ok(Object.hasOwn(state.staging, 'src/SearchPanel.js'))
  assert.equal(Object.hasOwn(state.staging, '.env.local'), false)
  assert.match(run(state, 'git diff --staged').output, /SearchPanel/)
})

test('adding a removed staged new file cancels the staged addition', () => {
  const state = createSimulatorState()
  run(state, 'git add src/SearchPanel.js')
  delete state.workingTree['src/SearchPanel.js']
  run(state, 'git add .')
  assert.equal(Object.hasOwn(state.staging, 'src/SearchPanel.js'), false)
  assert.doesNotMatch(run(state, 'git status').output, /SearchPanel/)
})

test('commits affect only staged files and update the local branch', () => {
  const state = createSimulatorState()
  run(state, 'git add styles.css')
  const commit = run(state, 'git commit -m "Update styles"')
  assert.match(commit.output, /Created simulated commit c\d{4}/)
  assert.match(run(state, 'git status').output, /src\/SearchPanel\.js/)
  assert.match(run(state, 'git status').output, /ahead of 'origin\/main' by 2 commits/)
})

test('dirty work is protected from branch switching until tracked and untracked work is stashed', () => {
  const state = createSimulatorState()
  run(state, 'git branch feature/search')
  assert.equal(run(state, 'git switch feature/search').ok, false)
  assert.equal(run(state, 'git stash push -u -m "save panel work"').ok, true)
  assert.equal(run(state, 'git switch feature/search').ok, true)
  assert.equal(run(state, 'git switch main').ok, true)
  assert.equal(run(state, 'git stash apply').ok, true)
  assert.match(run(state, 'git status').output, /styles\.css/)
})

test('fetch reveals an existing remote preview branch and tracking switch stays local', () => {
  const state = createSimulatorState('preview')
  assert.equal(state.branches['pro-coder-2-preview'], undefined)
  assert.equal(run(state, 'git fetch origin').ok, true)
  assert.equal(run(state, 'git switch --track origin/pro-coder-2-preview').ok, true)
  assert.equal(state.currentBranch, 'pro-coder-2-preview')
  assert.equal(state.upstreams['pro-coder-2-preview'], 'origin/pro-coder-2-preview')
})

test('fetch updates remote references without changing the branch or working files', () => {
  const state = createSimulatorState('preview')
  const branch = state.currentBranch
  const files = { ...state.workingTree }
  run(state, 'git fetch')
  assert.equal(state.currentBranch, branch)
  assert.deepEqual(state.workingTree, files)
  assert.ok(state.remoteBranches['origin/pro-coder-2-preview'])
})

test('merge conflicts require removing markers, staging the resolution, then committing', () => {
  const state = createSimulatorState('conflict')
  const merge = run(state, 'git merge preview')
  assert.equal(merge.ok, false)
  assert.match(run(state, 'git status --short').output, /UU src\/App\.js/)
  assert.equal(run(state, 'git add src/App.js').ok, false)
  assert.equal(run(state, 'resolve src/App.js theirs').ok, true)
  assert.equal(run(state, 'git add src/App.js').ok, true)
  assert.equal(state.conflicts.length, 0)
  assert.equal(run(state, 'git commit -m "Resolve app conflict"').ok, true)
  assert.equal(state.commits[state.branches.main].parents.length, 2)
})

test('merge abort restores the current commit without changing its branch', () => {
  const state = createSimulatorState('conflict')
  run(state, 'git merge preview')
  const branch = state.branches.main
  assert.equal(run(state, 'git merge --abort').ok, true)
  assert.equal(state.branches.main, branch)
  assert.deepEqual(state.workingTree, state.commits[branch].snapshot)
  assert.equal(state.conflicts.length, 0)
})

test('git restore --staged keeps working edits; git restore warns about discarded edits', () => {
  const state = createSimulatorState()
  run(state, 'git add styles.css')
  assert.equal(run(state, 'git restore --staged styles.css').ok, true)
  assert.match(state.workingTree['styles.css'], /background/)
  const untracked = state.workingTree['src/SearchPanel.js']
  assert.equal(run(state, 'git restore src/SearchPanel.js').ok, false)
  assert.equal(state.workingTree['src/SearchPanel.js'], untracked)
  const restore = run(state, 'git restore styles.css')
  assert.equal(restore.classification, 'Potentially destructive')
  assert.equal(state.workingTree['styles.css'], state.commits[state.branches.main].snapshot['styles.css'])
})

test('stash with untracked files preserves them; include-untracked can save and restore them', () => {
  const state = createSimulatorState()
  assert.equal(run(state, 'git stash push -m "tracked only"').ok, true)
  assert.ok(state.workingTree['src/SearchPanel.js'])
  assert.equal(run(state, 'git stash apply').ok, true)
  assert.ok(state.workingTree['src/SearchPanel.js'])
  assert.equal(run(state, 'git stash push -u -m "include new files"').ok, true)
  assert.equal(state.workingTree['src/SearchPanel.js'], undefined)
  assert.equal(run(state, 'git stash pop').ok, true)
  assert.ok(state.workingTree['src/SearchPanel.js'])
})

test('pull fast-forwards only when the simulated remote is ahead', () => {
  const state = createSimulatorState('preview')
  state.remoteServerBranches.main = state.remoteServerBranches['pro-coder-2-preview']
  const pulled = run(state, 'git pull')
  assert.equal(pulled.ok, true)
  assert.equal(state.branches.main, state.remoteServerBranches.main)
  assert.equal(state.workingTree['README.md'], state.commits[state.branches.main].snapshot['README.md'])
})

test('push updates only the simulated remote and force push is disabled', () => {
  const state = createSimulatorState()
  run(state, 'git add styles.css')
  run(state, 'git commit -m "Update styles"')
  const pushed = run(state, 'git push')
  assert.equal(pushed.ok, true)
  assert.equal(state.remoteServerBranches.main, state.branches.main)
  const force = run(state, 'git push --force')
  assert.equal(force.ok, false)
  assert.equal(force.classification, 'Potentially destructive')
})

test('terminal accepts only listed commands and rejects shell execution and chaining', () => {
  const state = createSimulatorState()
  const before = { ...state.workingTree }
  assert.equal(run(state, 'rm -rf .').ok, false)
  assert.equal(run(state, 'git status; git push').ok, false)
  assert.equal(run(state, 'npm install').ok, false)
  assert.deepEqual(state.workingTree, before)
})

test('pwd, ls, cd, and git init operate only on deterministic simulated directories', () => {
  const state = createSimulatorState()
  assert.match(run(state, 'ls').output, /package\.json/)
  assert.equal(run(state, 'cd /workspace/empty-project').ok, true)
  assert.equal(run(state, 'git status').ok, false)
  assert.equal(run(state, 'git init').ok, true)
  assert.equal(run(state, 'git status').ok, true)
  assert.equal(state.repoRoot, '/workspace/empty-project')
  assert.equal(run(state, 'git log').output, 'No commits yet.')
})

test('command risk classifications distinguish read-only, remote, and destructive operations', () => {
  assert.equal(classifyCommand('git status'), 'Read-only inspection')
  assert.equal(classifyCommand('git fetch origin'), 'Remote operation')
  assert.equal(classifyCommand('git restore src/App.js'), 'Potentially destructive')
  assert.equal(classifyCommand('git push --force'), 'Potentially destructive')
})
