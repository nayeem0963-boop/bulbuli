const ROOT = '/workspace/flower-app'
const EMPTY_PROJECT = '/workspace/empty-project'
const DIRECTORIES = [
  '/workspace',
  ROOT,
  `${ROOT}/src`,
  `${ROOT}/dist`,
  `${ROOT}/node_modules`,
  EMPTY_PROJECT,
]
const IGNORED_FILES = {
  '.env.local': 'SIMULATED_PLACEHOLDER_ONLY',
  'dist/preview.js': '// generated preview output',
  'node_modules/vite': '// installed package placeholder',
}
const BASE_FILES = {
  'README.md': '# Flower App\n\nA small simulated project.\n',
  'package.json': '{"scripts":{"dev":"vite"}}\n',
  'src/App.js': 'export default function App() {\n  return "Hello";\n}\n',
  'styles.css': 'body { color: #333; }\n',
}

function copyFiles(files) {
  return Object.fromEntries(Object.entries(files))
}

function copyMap(map) {
  return Object.fromEntries(Object.entries(map))
}

function addCommit(state, message, snapshot, parents = []) {
  const hash = `c${String(state.nextCommit++).padStart(4, '0')}`
  state.commits[hash] = {
    hash,
    message,
    parents: [...parents],
    snapshot: copyFiles(snapshot),
  }
  return hash
}

function createBaseState() {
  return {
    cwd: ROOT,
    repoRoot: ROOT,
    currentBranch: 'main',
    branches: {},
    remoteBranches: {},
    remoteServerBranches: {},
    upstreams: {},
    commits: {},
    nextCommit: 1,
    workingTree: {},
    staging: {},
    ignoredFiles: copyFiles(IGNORED_FILES),
    stashes: [],
    conflicts: [],
    mergeHead: null,
    directories: [...DIRECTORIES],
    remotes: { origin: 'https://example.invalid/flower-app.git' },
  }
}

export function createSimulatorState(scenario = 'starter') {
  const state = createBaseState()
  const base = copyFiles(BASE_FILES)
  const first = addCommit(state, 'Create Flower App', base)
  const firstSnapshot = copyFiles(state.commits[first].snapshot)

  if (scenario === 'conflict') {
    const mainFiles = { ...firstSnapshot, 'src/App.js': 'export default function App() {\n  return "Main version";\n}\n' }
    const previewFiles = { ...firstSnapshot, 'src/App.js': 'export default function App() {\n  return "Preview version";\n}\n' }
    const mainCommit = addCommit(state, 'Update app on main', mainFiles, [first])
    const previewCommit = addCommit(state, 'Update app on preview', previewFiles, [first])
    state.branches = { main: mainCommit, preview: previewCommit }
    state.remoteBranches = { 'origin/main': first, 'origin/preview': first }
    state.remoteServerBranches = { main: first, preview: previewCommit }
    state.upstreams = { main: 'origin/main' }
    state.workingTree = copyFiles(mainFiles)
    return state
  }

  if (scenario === 'preview') {
    const previewFiles = { ...firstSnapshot, 'README.md': `${firstSnapshot['README.md']}\nPreview branch ready.\n` }
    const previewCommit = addCommit(state, 'Prepare preview branch', previewFiles, [first])
    state.branches = { main: first }
    state.remoteBranches = { 'origin/main': first }
    state.remoteServerBranches = { main: first, 'pro-coder-2-preview': previewCommit }
    state.upstreams = { main: 'origin/main' }
    state.workingTree = copyFiles(firstSnapshot)
    return state
  }

  if (scenario !== 'starter') throw new Error(`Unknown simulator scenario: ${scenario}`)

  const localSnapshot = { ...firstSnapshot, 'README.md': `${firstSnapshot['README.md']}\nRun npm run dev to preview.\n` }
  const localCommit = addCommit(state, 'Add local development notes', localSnapshot, [first])
  state.branches = { main: localCommit }
  state.remoteBranches = { 'origin/main': first }
  state.remoteServerBranches = { main: first, 'pro-coder-2-preview': first }
  state.upstreams = { main: 'origin/main' }
  state.workingTree = {
    ...localSnapshot,
    'styles.css': 'body { color: #333; background: #f7f7f7; }\n',
    'src/SearchPanel.js': 'export function SearchPanel() {\n  return null;\n}\n',
  }
  return state
}

function response(output, ok = true, classification = 'Read-only inspection') {
  return { ok, output, classification }
}

function isInsideRepository(state) {
  return Boolean(state.repoRoot)
    && (state.cwd === state.repoRoot || state.cwd.startsWith(`${state.repoRoot}/`))
}

function headCommit(state) {
  const hash = state.branches[state.currentBranch]
  return state.commits[hash]
}

function headSnapshot(state) {
  return headCommit(state)?.snapshot ?? {}
}

function pathIsIgnored(state, path) {
  return Object.keys(state.ignoredFiles).some((ignored) => path === ignored || path.startsWith(`${ignored}/`))
}

function allKnownFiles(state) {
  return { ...headSnapshot(state), ...state.workingTree, ...state.ignoredFiles }
}

function relativePath(state, input) {
  let value = input.replace(/\\/g, '/')
  if (value.startsWith(`${state.repoRoot}/`)) value = value.slice(state.repoRoot.length + 1)
  else if (value === state.repoRoot) return '.'
  else if (value.startsWith('/')) return null
  const current = state.cwd === state.repoRoot ? '' : state.cwd.slice(state.repoRoot.length + 1)
  const parts = `${current}/${value}`.split('/').filter(Boolean)
  const normalized = []
  for (const part of parts) {
    if (part === '.') continue
    if (part === '..') {
      if (!normalized.length) return null
      normalized.pop()
    } else {
      normalized.push(part)
    }
  }
  return normalized.join('/')
}

function resolveCommit(state, ref) {
  const hash = state.branches[ref] ?? state.remoteBranches[ref] ?? ref
  return state.commits[hash] ? hash : null
}

function parentsOf(state, hash) {
  return state.commits[hash]?.parents ?? []
}

function isAncestor(state, ancestor, descendant) {
  if (!ancestor || !descendant) return false
  const pending = [descendant]
  const seen = new Set()
  while (pending.length) {
    const current = pending.pop()
    if (current === ancestor) return true
    if (seen.has(current)) continue
    seen.add(current)
    pending.push(...parentsOf(state, current))
  }
  return false
}

function mergeBase(state, left, right) {
  const leftAncestors = new Set()
  const visit = (hash, set) => {
    const pending = [hash]
    while (pending.length) {
      const current = pending.pop()
      if (!current || set.has(current)) continue
      set.add(current)
      pending.push(...parentsOf(state, current))
    }
  }
  visit(left, leftAncestors)
  const candidates = new Set()
  visit(right, candidates)
  return [...candidates].find((hash) => leftAncestors.has(hash)) ?? null
}

function stagedAndWorkingChanges(state) {
  const head = headSnapshot(state)
  const stagedPaths = new Set([...Object.keys(head), ...Object.keys(state.staging)])
  const staged = [...stagedPaths].filter((path) => (
    Object.prototype.hasOwnProperty.call(state.staging, path)
      ? state.staging[path] !== head[path]
      : false
  ))
  const index = { ...head }
  for (const [path, content] of Object.entries(state.staging)) {
    if (content === null) delete index[path]
    else index[path] = content
  }
  const workingPaths = new Set([...Object.keys(index), ...Object.keys(state.workingTree)])
  const unstaged = [...workingPaths].filter((path) => {
    if (pathIsIgnored(state, path)) return false
    if (!Object.prototype.hasOwnProperty.call(head, path) && !Object.prototype.hasOwnProperty.call(state.staging, path)) return false
    return (index[path] ?? null) !== (state.workingTree[path] ?? null)
  })
  const untracked = Object.keys(state.workingTree).filter((path) => (
    !Object.prototype.hasOwnProperty.call(head, path)
      && !Object.prototype.hasOwnProperty.call(state.staging, path)
      && !pathIsIgnored(state, path)
  ))
  return { staged, unstaged, untracked }
}

function stagedCode(state, path) {
  if (!Object.prototype.hasOwnProperty.call(headSnapshot(state), path)) return 'A'
  return state.staging[path] === null ? 'D' : 'M'
}

function workingCode(state, path) {
  return state.workingTree[path] === undefined ? 'D' : 'M'
}

function changeDescription(state, path, staged) {
  if (staged && !Object.prototype.hasOwnProperty.call(headSnapshot(state), path)) return `  new file: ${path}`
  if (staged && state.staging[path] === null) return `  deleted: ${path}`
  if (!staged && state.workingTree[path] === undefined) return `  deleted: ${path}`
  return `  modified: ${path}`
}

function hasWorkingChanges(state) {
  const changes = stagedAndWorkingChanges(state)
  return changes.staged.length + changes.unstaged.length + changes.untracked.length > 0
    || state.conflicts.length > 0
}

function statusOutput(state, short = false) {
  const changes = stagedAndWorkingChanges(state)
  const branch = state.currentBranch
  const upstream = state.upstreams[branch]
  const remoteHash = upstream ? state.remoteBranches[upstream] : null
  const ahead = remoteHash ? countAhead(state, state.branches[branch], remoteHash) : 0
  const behind = remoteHash ? countAhead(state, remoteHash, state.branches[branch]) : 0
  if (short) {
    const rows = new Map()
    for (const path of changes.staged) rows.set(path, `${stagedCode(state, path)} `)
    for (const path of changes.unstaged) rows.set(path, `${rows.get(path)?.[0] ?? ' '} ${workingCode(state, path)}`)
    for (const path of changes.untracked) rows.set(path, '??')
    for (const path of state.conflicts) rows.set(path, 'UU')
    const lines = [...rows].map(([path, code]) => `${code} ${path}`)
    return lines.length ? lines.join('\n') : 'Working tree clean'
  }
  const lines = [`On branch ${branch}`]
  if (upstream) {
    if (ahead && behind) lines.push(`Your branch and '${upstream}' have diverged (${ahead} local and ${behind} remote-only commits).`)
    else if (ahead) lines.push(`Your branch is ahead of '${upstream}' by ${ahead} commit${ahead === 1 ? '' : 's'}.`)
    else if (behind) lines.push(`Your branch is behind '${upstream}' by ${behind} commit${behind === 1 ? '' : 's'}.`)
    else lines.push(`Your branch is up to date with '${upstream}'.`)
  } else {
    lines.push('No upstream branch is configured.')
  }
  if (state.conflicts.length) {
    lines.push('', 'You have unresolved merge conflicts:', ...state.conflicts.map((path) => `  both modified: ${path}`))
  }
  if (changes.staged.length) lines.push('', 'Changes to be committed:', ...changes.staged.map((path) => changeDescription(state, path, true)))
  if (changes.unstaged.length) lines.push('', 'Changes not staged for commit:', ...changes.unstaged.map((path) => changeDescription(state, path, false)))
  if (changes.untracked.length) lines.push('', 'Untracked files:', ...changes.untracked.map((path) => `  ${path}`))
  if (!hasWorkingChanges(state)) lines.push('', 'Working tree clean.')
  if (Object.keys(state.ignoredFiles).length) lines.push('', 'Ignored files are hidden from status.')
  return lines.join('\n')
}

function countAhead(state, localHash, remoteHash) {
  const ancestors = (start) => {
    const pending = [start]
    const found = new Set()
    while (pending.length) {
      const current = pending.pop()
      if (!current || found.has(current)) continue
      found.add(current)
      pending.push(...parentsOf(state, current))
    }
    return found
  }
  const localAncestors = ancestors(localHash)
  const remoteAncestors = ancestors(remoteHash)
  return [...localAncestors].filter((hash) => !remoteAncestors.has(hash)).length
}

function diffOutput(before, after, label) {
  const paths = [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((path) => (before[path] ?? null) !== (after[path] ?? null))
  if (!paths.length) return 'No differences.'
  return paths.map((path) => {
    const oldLines = (before[path] ?? '').replace(/\n$/, '').split('\n')
    const newLines = (after[path] ?? '').replace(/\n$/, '').split('\n')
    return [
      `diff -- ${path} (${label})`,
      ...(before[path] === undefined ? [] : oldLines.map((line) => `- ${line}`)),
      ...(after[path] === undefined ? [] : newLines.map((line) => `+ ${line}`)),
    ].join('\n')
  }).join('\n\n')
}

function currentIndex(state) {
  const index = copyFiles(headSnapshot(state))
  for (const [path, content] of Object.entries(state.staging)) {
    if (content === null) delete index[path]
    else index[path] = content
  }
  return index
}

function tokenize(command) {
  if (/[;&|<>`$()\n\r]/.test(command)) return null
  const matches = command.match(/"[^"]*"|'[^']*'|[^\s]+/g) ?? []
  return matches.map((token) => (
    (token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))
      ? token.slice(1, -1)
      : token
  ))
}

function resolveDirectory(state, input) {
  const parts = (input.startsWith('/') ? input : `${state.cwd}/${input}`).split('/').filter(Boolean)
  const normalized = []
  for (const part of parts) {
    if (part === '.') continue
    if (part === '..') normalized.pop()
    else normalized.push(part)
  }
  const path = `/${normalized.join('/')}`
  return state.directories.includes(path) ? path : null
}

function listDirectory(state) {
  const names = new Set()
  for (const dir of state.directories) {
    if (dir !== state.cwd && dir.startsWith(`${state.cwd}/`)) {
      const child = dir.slice(state.cwd.length + 1).split('/')[0]
      if (child) names.add(child)
    }
  }
  const rootRelative = state.cwd === state.repoRoot
    ? ''
    : state.repoRoot && state.cwd.startsWith(`${state.repoRoot}/`)
      ? state.cwd.slice(state.repoRoot.length + 1)
      : null
  if (rootRelative !== null) {
    const prefix = rootRelative ? `${rootRelative}/` : ''
    for (const path of Object.keys(allKnownFiles(state))) {
      if (path.startsWith(prefix)) {
        const child = path.slice(prefix.length).split('/')[0]
        if (child) names.add(child)
      }
    }
  }
  return [...names].sort().join('  ') || '(empty directory)'
}

function createBranchName(name) {
  return /^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(name)
    && !name.includes('..')
    && !name.endsWith('/')
    && !name.endsWith('.')
}

function replaceFile(files, path, content) {
  const next = copyFiles(files)
  if (content === null || content === undefined) delete next[path]
  else next[path] = content
  return next
}

function mergeFiles(state, oursHash, theirsHash, theirsLabel) {
  const baseHash = mergeBase(state, oursHash, theirsHash)
  const base = state.commits[baseHash]?.snapshot ?? {}
  const ours = state.commits[oursHash].snapshot
  const theirs = state.commits[theirsHash].snapshot
  const merged = {}
  const conflicts = []
  const paths = new Set([...Object.keys(base), ...Object.keys(ours), ...Object.keys(theirs)])
  for (const path of paths) {
    const baseContent = base[path] ?? null
    const oursContent = ours[path] ?? null
    const theirsContent = theirs[path] ?? null
    if (oursContent === theirsContent) {
      if (oursContent !== null) merged[path] = oursContent
    } else if (oursContent === baseContent) {
      if (theirsContent !== null) merged[path] = theirsContent
    } else if (theirsContent === baseContent) {
      if (oursContent !== null) merged[path] = oursContent
    } else {
      conflicts.push(path)
      merged[path] = `<<<<<<< HEAD\n${oursContent ?? ''}=======\n${theirsContent ?? ''}>>>>>>> ${theirsLabel}\n`
    }
  }
  return { merged, conflicts }
}

function mergeBranch(state, sourceRef) {
  if (hasWorkingChanges(state)) {
    return response('Commit, stash, or safely restore local changes before merging.', false, 'Local modification')
  }
  const theirsHash = resolveCommit(state, sourceRef)
  if (!theirsHash) return response(`Branch or remote-tracking ref not found: ${sourceRef}`, false)
  const oursHash = state.branches[state.currentBranch]
  if (!oursHash) return response('The current branch has no commits to merge into.', false)
  if (isAncestor(state, theirsHash, oursHash)) return response('Already up to date.')
  if (isAncestor(state, oursHash, theirsHash)) {
    state.branches[state.currentBranch] = theirsHash
    state.workingTree = copyFiles(state.commits[theirsHash].snapshot)
    return response(`Fast-forwarded ${state.currentBranch} to ${sourceRef}.`, true, 'Local modification')
  }
  const { merged, conflicts } = mergeFiles(state, oursHash, theirsHash, sourceRef)
  state.workingTree = merged
  if (conflicts.length) {
    state.conflicts = conflicts
    state.mergeHead = theirsHash
    return response(`Merge stopped for conflicts in: ${conflicts.join(', ')}.\nUse the simulator helper: resolve <path> ours|theirs, then git add <path> and git commit.`, false, 'Local modification')
  }
  const mergeHash = addCommit(state, `Merge ${sourceRef}`, merged, [oursHash, theirsHash])
  state.branches[state.currentBranch] = mergeHash
  return response(`Merged ${sourceRef} in simulated commit ${mergeHash}.`, true, 'Local modification')
}

function runGitCommand(state, args) {
  const [subcommand, ...rest] = args
  if (!isInsideRepository(state) && subcommand !== 'init') {
    return response('Not inside a simulated Git repository. Use cd to enter a project or run git init.', false)
  }

  if (subcommand === 'init') {
    if (isInsideRepository(state)) return response(`Already inside the simulated repository at ${state.repoRoot}.`)
    state.repoRoot = state.cwd
    state.workingTree = {}
    state.staging = {}
    state.ignoredFiles = {}
    state.branches = {}
    state.remoteBranches = {}
    state.remoteServerBranches = {}
    state.upstreams = {}
    state.remotes = {}
    state.conflicts = []
    state.mergeHead = null
    state.commits = {}
    state.nextCommit = 1
    state.branches.main = null
    state.currentBranch = 'main'
    return response(`Initialized an empty simulated repository at ${state.repoRoot}.`, true, 'Local modification')
  }

  if (subcommand === 'status') {
    if (rest.length === 0) return response(statusOutput(state))
    if (rest.length === 1 && rest[0] === '--short') return response(statusOutput(state, true))
    return response('Supported forms: git status, git status --short.', false)
  }

  if (subcommand === 'add') {
    if (!rest.length) return response('Choose a file path, directory, or "." to stage.', false)
    const paths = new Set()
    if (rest.length === 1 && ['.', '-A', '--all'].includes(rest[0])) {
      for (const path of [...Object.keys(headSnapshot(state)), ...Object.keys(state.staging), ...Object.keys(state.workingTree)]) {
        if (!pathIsIgnored(state, path)) paths.add(path)
      }
    } else {
      for (const input of rest) {
        const path = relativePath(state, input.replace(/\/$/, ''))
        if (!path) return response(`Path is outside the simulated repository: ${input}`, false)
        if (pathIsIgnored(state, path)) return response(`${path} is ignored. The simulator will not stage it.`, false)
        if (Object.prototype.hasOwnProperty.call(state.workingTree, path)
          || Object.prototype.hasOwnProperty.call(headSnapshot(state), path)
          || Object.prototype.hasOwnProperty.call(state.staging, path)) {
          paths.add(path)
        } else {
          const prefix = path === '.' ? '' : `${path}/`
          const matches = [...new Set([...Object.keys(state.workingTree), ...Object.keys(headSnapshot(state))])]
            .filter((candidate) => candidate.startsWith(prefix) && !pathIsIgnored(state, candidate))
          if (!matches.length) return response(`Path not found in the simulated repository: ${input}`, false)
          matches.forEach((candidate) => paths.add(candidate))
        }
      }
    }
    for (const path of paths) {
      if (state.conflicts.includes(path) && /^(<<<<<<<|=======|>>>>>>>)/m.test(state.workingTree[path] ?? '')) {
        return response(`Conflict markers remain in ${path}. Resolve the content before staging it.`, false, 'Local modification')
      }
    }
    for (const path of paths) {
      if (Object.prototype.hasOwnProperty.call(state.workingTree, path)) state.staging[path] = state.workingTree[path]
      else if (Object.prototype.hasOwnProperty.call(headSnapshot(state), path)) state.staging[path] = null
      else delete state.staging[path]
    }
    state.conflicts = state.conflicts.filter((path) => !paths.has(path))
    return response(paths.size ? `Staged ${paths.size} simulated path${paths.size === 1 ? '' : 's'}.` : 'No non-ignored changes to stage.', true, 'Local modification')
  }

  if (subcommand === 'commit') {
    if (rest[0] !== '-m' || rest.length < 2) return response('Supported form: git commit -m "message".', false)
    if (state.conflicts.length) return response('Resolve and stage every conflicted file before committing.', false, 'Local modification')
    const changed = Object.keys(state.staging).filter((path) => state.staging[path] !== headSnapshot(state)[path])
    if (!changed.length) return response('Nothing staged to commit. Review changes and use git add first.', false)
    let snapshot = copyFiles(headSnapshot(state))
    for (const path of changed) snapshot = replaceFile(snapshot, path, state.staging[path])
    const parents = [state.branches[state.currentBranch]].filter(Boolean)
    if (state.mergeHead) parents.push(state.mergeHead)
    const hash = addCommit(state, rest.slice(1).join(' '), snapshot, parents)
    state.branches[state.currentBranch] = hash
    state.staging = {}
    state.mergeHead = null
    return response(`Created simulated commit ${hash}.`, true, 'Local modification')
  }

  if (subcommand === 'branch') {
    if (!rest.length) {
      return response(Object.keys(state.branches).sort().map((name) => `${name === state.currentBranch ? '* ' : '  '}${name}`).join('\n'))
    }
    if (rest.length === 1 && rest[0] === '--show-current') return response(state.currentBranch)
    if (rest.length !== 1 || !createBranchName(rest[0])) return response('Supported forms: git branch, git branch --show-current, git branch <new-name>.', false)
    if (state.branches[rest[0]] || state.remoteBranches[rest[0]]) return response(`Branch already exists: ${rest[0]}`, false)
    state.branches[rest[0]] = state.branches[state.currentBranch]
    return response(`Created local branch ${rest[0]}; you are still on ${state.currentBranch}.`, true, 'Local modification')
  }

  if (subcommand === 'switch') {
    if (hasWorkingChanges(state)) return response('Switch blocked to protect uncommitted changes. Review status, then commit, stash, or restore intentionally.', false, 'Local modification')
    let branch
    let upstream = null
    if (rest.length === 2 && ['-c', '--create'].includes(rest[0])) {
      branch = rest[1]
      if (!createBranchName(branch)) return response('Invalid local branch name.', false)
      if (state.branches[branch]) return response(`Local branch already exists: ${branch}`, false)
      state.branches[branch] = state.branches[state.currentBranch]
    } else if (rest.length === 1) {
      branch = rest[0]
    } else if (rest.length === 2 && ['--track', '-t'].includes(rest[0])) {
      upstream = rest[1]
      if (!state.remoteBranches[upstream]) return response(`Remote-tracking branch not found: ${upstream}. Run git fetch first.`, false)
      branch = upstream.replace(/^origin\//, '')
      if (state.branches[branch]) return response(`Local branch already exists: ${branch}`, false)
      state.branches[branch] = state.remoteBranches[upstream]
    } else {
      return response('Supported forms: git switch <branch>, git switch -c <new-name>, git switch --track origin/<branch>.', false)
    }
    if (!Object.prototype.hasOwnProperty.call(state.branches, branch)) return response(`Local branch not found: ${branch}`, false)
    state.currentBranch = branch
    if (upstream) state.upstreams[branch] = upstream
    state.workingTree = copyFiles(headSnapshot(state))
    state.staging = {}
    return response(`Switched to simulated branch ${branch}.`, true, 'Local modification')
  }

  if (subcommand === 'log') {
    if (rest.length > 1 || (rest.length === 1 && rest[0] !== '--oneline')) return response('Supported forms: git log, git log --oneline.', false)
    if (!state.branches[state.currentBranch]) return response('No commits yet.')
    const lines = []
    const pending = [state.branches[state.currentBranch]]
    const seen = new Set()
    while (pending.length && lines.length < 8) {
      const current = pending.shift()
      if (!current || seen.has(current)) continue
      seen.add(current)
      const commit = state.commits[current]
      if (!commit) continue
      lines.push(`${commit.hash} ${commit.message}`)
      pending.unshift(...commit.parents)
    }
    return response(lines.join('\n'))
  }

  if (subcommand === 'diff') {
    if (!rest.length) {
      const trackedWorkingTree = Object.fromEntries(Object.entries(state.workingTree)
        .filter(([path]) => Object.prototype.hasOwnProperty.call(headSnapshot(state), path) || Object.prototype.hasOwnProperty.call(state.staging, path)))
      return response(diffOutput(currentIndex(state), trackedWorkingTree, 'unstaged'))
    }
    if (rest.length === 1 && ['--staged', '--cached'].includes(rest[0])) {
      return response(diffOutput(headSnapshot(state), currentIndex(state), 'staged'))
    }
    return response('Supported forms: git diff, git diff --staged.', false)
  }

  if (subcommand === 'remote') {
    if (rest.length === 0) return response(Object.keys(state.remotes).sort().join('\n') || 'No simulated remotes configured.')
    if (rest.length === 1 && rest[0] === '-v') {
      return response(Object.entries(state.remotes).map(([name, url]) => `${name} ${url} (simulated)`).join('\n'))
    }
    return response('Supported forms: git remote, git remote -v.', false)
  }

  if (subcommand === 'fetch') {
    if (rest.length > 1 || (rest.length === 1 && !state.remotes[rest[0]])) return response('Supported form: git fetch [origin].', false)
    const before = copyMap(state.remoteBranches)
    for (const [branch, hash] of Object.entries(state.remoteServerBranches)) state.remoteBranches[`origin/${branch}`] = hash
    const updated = Object.keys(state.remoteBranches).filter((ref) => state.remoteBranches[ref] !== before[ref])
    return response(updated.length
      ? `Fetched simulated origin. Updated: ${updated.join(', ')}.\nYour current branch and working files did not change.`
      : 'Fetched simulated origin. No remote-tracking updates.', true, 'Remote operation')
  }

  if (subcommand === 'pull') {
    if (rest.length) return response('Supported form: git pull (uses the configured upstream).', false)
    if (hasWorkingChanges(state)) return response('Pull blocked to protect uncommitted changes. Commit, stash, or restore intentionally first.', false, 'Remote operation')
    const upstream = state.upstreams[state.currentBranch]
    if (!upstream) return response('No upstream is configured for this branch. Fetch and set tracking before pulling.', false)
    const remoteBranch = upstream.replace(/^origin\//, '')
    const remoteHash = state.remoteServerBranches[remoteBranch]
    if (!remoteHash) return response(`The simulated remote has no branch ${upstream}.`, false)
    state.remoteBranches[upstream] = remoteHash
    const localHash = state.branches[state.currentBranch]
    if (!localHash) return response('The current branch has no commits to pull into.', false, 'Remote operation')
    if (localHash === remoteHash || isAncestor(state, remoteHash, localHash)) {
      return response(localHash === remoteHash ? 'Already up to date.' : 'Local branch is ahead; no pull was needed.', true, 'Remote operation')
    }
    const merged = mergeBranch(state, upstream)
    return response(`Pulled simulated ${upstream}.\n${merged.output}`, merged.ok, 'Remote operation')
  }

  if (subcommand === 'push') {
    if (rest.some((arg) => ['--force', '-f', '--force-with-lease'].includes(arg))) {
      return response('Force-push is disabled in this simulator. Inspect divergence and preserve remote work instead.', false, 'Potentially destructive')
    }
    let branch = state.currentBranch
    let upstream = state.upstreams[branch]
    if (rest.length === 3 && rest[0] === '-u' && state.remotes[rest[1]]) {
      branch = rest[2]
      if (!state.branches[branch]) return response(`Local branch not found: ${branch}`, false)
      upstream = `${rest[1]}/${branch}`
    } else if (rest.length) {
      return response('Supported forms: git push, git push -u origin <branch>.', false)
    }
    if (!upstream) return response('No upstream is configured. Use git push -u origin <branch> after checking your remote and branch.', false)
    const remoteBranch = upstream.slice(upstream.indexOf('/') + 1)
    const remoteHash = state.remoteServerBranches[remoteBranch]
    const localHash = state.branches[branch]
    if (!localHash) return response('There are no commits to push.', false)
    if (remoteHash && !isAncestor(state, remoteHash, localHash)) {
      return response('Push rejected: the simulated remote contains commits not in your local branch. Fetch and inspect before reconciling.', false, 'Remote operation')
    }
    state.remoteServerBranches[remoteBranch] = localHash
    state.remoteBranches[upstream] = localHash
    state.upstreams[branch] = upstream
    return response(`Pushed simulated ${branch} to ${upstream}. No real repository was contacted.`, true, 'Remote operation')
  }

  if (subcommand === 'merge') {
    if (rest.length === 1 && rest[0] === '--abort') {
      if (!state.mergeHead) return response('There is no simulated merge to abort.', false)
      state.workingTree = copyFiles(headSnapshot(state))
      state.staging = {}
      state.conflicts = []
      state.mergeHead = null
      return response('Aborted the simulated merge; the current branch was preserved.', true, 'Local modification')
    }
    if (rest.length !== 1) return response('Supported forms: git merge <branch>, git merge --abort.', false)
    return mergeBranch(state, rest[0])
  }

  if (subcommand === 'restore') {
    let staged = false
    let argsAfterOptions = [...rest]
    if (argsAfterOptions[0] === '--staged') {
      staged = true
      argsAfterOptions.shift()
    }
    if (argsAfterOptions[0] === '--') argsAfterOptions.shift()
    if (argsAfterOptions.length !== 1) return response('Supported forms: git restore <path>, git restore --staged <path>.', false)
    const path = relativePath(state, argsAfterOptions[0])
    if (!path || path === '.') return response('Name one file inside the simulated repository.', false)
    if (staged) {
      delete state.staging[path]
      return response(`Restored the staging entry for ${path} from HEAD; working-tree content was kept.`, true, 'Local modification')
    }
    if (!Object.prototype.hasOwnProperty.call(headSnapshot(state), path) && !Object.prototype.hasOwnProperty.call(state.staging, path)) {
      return response(`${path} is untracked. git restore will not remove it in this simulator.`, false)
    }
    const source = Object.prototype.hasOwnProperty.call(state.staging, path)
      ? state.staging[path]
      : headSnapshot(state)[path]
    state.workingTree = replaceFile(state.workingTree, path, source ?? null)
    return response(`Restored ${path} from the index. Any unstaged edits to that file were discarded in this simulation.`, true, 'Potentially destructive')
  }

  if (subcommand === 'stash') {
    const action = rest[0] ?? 'push'
    if (action === 'list' && rest.length === 1) {
      return response(state.stashes.length
        ? state.stashes.map((stash, index) => `stash@{${index}}: ${stash.message}`).join('\n')
        : 'No simulated stashes.')
    }
    if (['push', '-u', '--include-untracked'].includes(action)) {
      if (state.conflicts.length) return response('Resolve or abort the merge before stashing changes.', false)
      const includeUntracked = action !== 'push' || rest.includes('-u') || rest.includes('--include-untracked')
      const changes = stagedAndWorkingChanges(state)
      const hasTrackedChanges = changes.staged.length + changes.unstaged.length > 0
      if (!hasTrackedChanges && !(includeUntracked && changes.untracked.length)) return response('No changes to stash.', false)
      const messageIndex = rest.indexOf('-m')
      const message = messageIndex >= 0 ? rest.slice(messageIndex + 1).join(' ') : 'Simulated work in progress'
      const savedWorking = copyFiles(state.workingTree)
      const untrackedFiles = Object.fromEntries(changes.untracked.map((path) => [path, savedWorking[path]]))
      if (!includeUntracked) {
        for (const path of changes.untracked) delete savedWorking[path]
      }
      state.stashes.unshift({
        message,
        base: state.branches[state.currentBranch],
        workingTree: savedWorking,
        staging: copyMap(state.staging),
      })
      const untrackedToKeep = includeUntracked ? [] : changes.untracked
      state.workingTree = copyFiles(headSnapshot(state))
      for (const path of untrackedToKeep) state.workingTree[path] = untrackedFiles[path]
      state.staging = {}
      return response(`Saved simulated changes as stash@{0}: ${message}.`, true, 'Local modification')
    }
    if (action === 'apply' || action === 'pop') {
      if (rest.length !== 1 || !state.stashes.length) return response('No simulated stash is available to apply.', false)
      const currentChanges = stagedAndWorkingChanges(state)
      if (currentChanges.staged.length || currentChanges.unstaged.length || state.conflicts.length) {
        return response('Stash apply blocked to protect current changes. Commit, stash, or restore tracked edits first.', false)
      }
      const stash = state.stashes[0]
      if (stash.base !== state.branches[state.currentBranch]) return response('This stash was created from another commit. Switch back to its original branch before applying.', false)
      const overlappingUntracked = currentChanges.untracked.find((path) => Object.prototype.hasOwnProperty.call(stash.workingTree, path))
      if (overlappingUntracked) return response(`Stash apply would overwrite untracked ${overlappingUntracked}. Move it safely before applying.`, false)
      const currentUntracked = Object.fromEntries(currentChanges.untracked.map((path) => [path, state.workingTree[path]]))
      state.workingTree = { ...copyFiles(stash.workingTree), ...currentUntracked }
      state.staging = copyMap(stash.staging)
      if (action === 'pop') state.stashes.shift()
      return response(`${action === 'pop' ? 'Applied and removed' : 'Applied'} the simulated stash.`, true, 'Local modification')
    }
    return response('Supported forms: git stash push [-u] [-m "message"], git stash list, git stash apply, git stash pop.', false)
  }

  return response(`Unsupported simulated Git command: git ${subcommand ?? ''}`.trim(), false)
}

function resolveConflict(state, args) {
  if (args.length !== 2 || !['ours', 'theirs'].includes(args[1])) {
    return response('Simulator helper (not real Git): resolve <path> ours|theirs.', false)
  }
  const path = relativePath(state, args[0])
  if (!path || !state.conflicts.includes(path)) return response(`No simulated conflict for ${args[0]}.`, false)
  const ours = state.commits[state.branches[state.currentBranch]].snapshot[path]
  const theirs = state.commits[state.mergeHead]?.snapshot[path]
  const content = args[1] === 'ours' ? ours : theirs
  state.workingTree = replaceFile(state.workingTree, path, content ?? null)
  return response(`Kept ${args[1]} content for ${path}. Review it, then use git add ${path}.`, true, 'Local modification')
}

export function classifyCommand(command) {
  const tokens = tokenize(command.trim())
  if (!tokens?.length) return 'Potentially destructive'
  if (['pwd', 'ls'].includes(tokens[0]) || (tokens[0] === 'cd')) return 'Read-only inspection'
  if (tokens[0] === 'resolve') return 'Local modification'
  if (tokens[0] !== 'git') return 'Potentially destructive'
  const [subcommand, ...args] = tokens.slice(1)
  if (['status', 'log', 'diff'].includes(subcommand)) return 'Read-only inspection'
  if (subcommand === 'remote' && (args.length === 0 || args.length === 1 && args[0] === '-v')) return 'Read-only inspection'
  if (subcommand === 'branch' && (args.length === 0 || args.length === 1 && args[0] === '--show-current')) {
    return 'Read-only inspection'
  }
  if (subcommand === 'restore' && !args.includes('--staged')) return 'Potentially destructive'
  if (subcommand === 'push' && args.some((arg) => arg === '-f' || arg.startsWith('--force'))) return 'Potentially destructive'
  if (['fetch', 'pull', 'push'].includes(subcommand)) return 'Remote operation'
  if (['add', 'commit', 'switch', 'merge', 'stash', 'init'].includes(subcommand)) return 'Local modification'
  if (subcommand === 'branch' && args.length === 1 && args[0] !== '--show-current') return 'Local modification'
  return 'Potentially destructive'
}

export function runSimulatedCommand(state, rawCommand) {
  const command = rawCommand.trim()
  if (!command) return response('Type one supported simulated command.', false)
  const tokens = tokenize(command)
  if (!tokens?.length) {
    return response('Only one simple command is allowed. Pipes, chaining, redirection, substitutions, and shell operators are disabled.', false, 'Potentially destructive')
  }

  const [first, ...rest] = tokens
  const classification = classifyCommand(command)
  if (first === 'pwd' && rest.length === 0) return response(state.cwd)
  if (first === 'ls' && rest.length === 0) return response(listDirectory(state))
  if (first === 'ls') return response('Supported form: ls.', false)
  if (first === 'cd' && rest.length <= 1) {
    const target = rest[0] ?? '/workspace'
    const destination = resolveDirectory(state, target)
    if (!destination) return response(`No simulated directory: ${target}`, false)
    state.cwd = destination
    return response(`Changed simulated directory to ${destination}.`)
  }
  if (first === 'resolve') return resolveConflict(state, rest)
  if (first === 'git') return runGitCommand(state, rest)
  return response(`Command not available in this simulator: ${first}. No system command was run.`, false, classification)
}
