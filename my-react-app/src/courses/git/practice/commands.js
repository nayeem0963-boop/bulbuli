export const COMMAND_PRACTICE = [
  {
    id: 'inspect-status',
    skill: 'Working tree inspection',
    prompt: 'You edited files and want to see what is staged, modified, untracked, or ignored.',
    accepted: ['git status', 'git status --short'],
    hint: 'Use Git’s status command before making a change.',
    explanation: 'Git status compares the working tree and staging area with the current commit.',
    prerequisites: 'Run it from inside a Git repository.',
    consequence: 'Read-only inspection; it does not change files or branches.',
    classification: 'Read-only inspection',
  },
  {
    id: 'inspect-diff',
    skill: 'Reviewing changes',
    prompt: 'Review edits that have not been staged yet.',
    accepted: ['git diff'],
    hint: 'The default diff compares your working tree with the staging area.',
    explanation: 'Git diff shows unstaged changes so you can review them before adding anything.',
    prerequisites: 'Run it inside a repository with working-tree changes.',
    consequence: 'Read-only inspection.',
    classification: 'Read-only inspection',
  },
  {
    id: 'stage-file',
    skill: 'Staging',
    prompt: 'Stage only the edited file src/App.js.',
    accepted: ['git add src/App.js', 'git add ./src/App.js'],
    hint: 'Use git add followed by the specific file path.',
    explanation: 'Naming the file stages that file without staging unrelated work.',
    prerequisites: 'The file must exist in the repository and should be reviewed first.',
    consequence: 'Changes the staging area, not the commit history.',
    classification: 'Local modification',
  },
  {
    id: 'stage-all',
    skill: 'Staging',
    prompt: 'From the repository root, stage all non-ignored changes, including deletions.',
    accepted: ['git add .', 'git add -A', 'git add --all'],
    hint: 'Choose the Git add form that stages all changes, including deletions.',
    explanation: 'These forms stage changes across the repository. Review status first so you do not include unrelated files.',
    prerequisites: 'Inspect the working tree and ensure secrets and generated files are ignored.',
    consequence: 'Changes the staging area; it does not create a commit.',
    classification: 'Local modification',
  },
  {
    id: 'unstage-file',
    skill: 'Safe undo',
    prompt: 'Unstage src/App.js but keep its current edits in your working tree.',
    accepted: ['git restore --staged src/App.js', 'git restore --staged -- src/App.js'],
    hint: 'Restore only the index, not the working-tree file.',
    explanation: 'The --staged option moves the index entry back to HEAD while preserving the working-tree edits.',
    prerequisites: 'Check the staged diff first and name the intended path.',
    consequence: 'Changes the staging area; the file contents remain edited.',
    classification: 'Local modification',
  },
  {
    id: 'commit-staged',
    skill: 'Committing',
    prompt: 'Create a commit from staged changes with the message Add search panel.',
    accepted: [
      'git commit -m "Add search panel"',
      "git commit -m 'Add search panel'",
    ],
    hint: 'A commit message is supplied with -m.',
    explanation: 'Git commits exactly what is staged, not every unstaged edit.',
    prerequisites: 'Review git diff --staged and confirm the staging area contains only intended files.',
    consequence: 'Adds a new local commit; it does not publish to a remote.',
    classification: 'Local modification',
  },
  {
    id: 'create-branch',
    skill: 'Branching',
    prompt: 'Create a local branch named feature/search without switching to it.',
    accepted: ['git branch feature/search'],
    hint: 'Use git branch with the new branch name.',
    explanation: 'git branch <name> creates a branch pointer at the current commit but leaves you on the current branch.',
    prerequisites: 'Choose a clear branch name and confirm the current branch.',
    consequence: 'Adds a local branch; the working tree and current branch do not change.',
    classification: 'Local modification',
  },
  {
    id: 'switch-branch',
    skill: 'Branch switching',
    prompt: 'Switch to an existing local branch named pro-coder-2-preview.',
    accepted: ['git switch pro-coder-2-preview'],
    hint: 'Use git switch followed by the existing local branch.',
    explanation: 'git switch changes the current branch. Git may refuse if local edits would be overwritten.',
    prerequisites: 'Check status and preserve or safely stash uncommitted work first.',
    consequence: 'Changes the current branch and may update tracked working-tree files.',
    classification: 'Local modification',
  },
  {
    id: 'track-remote',
    skill: 'Remote tracking',
    prompt: 'Create a local branch that tracks the already-fetched origin/pro-coder-2-preview branch.',
    accepted: [
      'git switch --track origin/pro-coder-2-preview',
      'git switch -t origin/pro-coder-2-preview',
    ],
    hint: 'Use switch with its tracking option and the remote-tracking branch.',
    explanation: 'The tracking option creates a local branch and connects it to the remote-tracking branch.',
    prerequisites: 'Fetch first if the origin branch is not listed locally; preserve local changes before switching.',
    consequence: 'Creates and switches to a local branch; no remote is contacted by this command.',
    classification: 'Local modification',
  },
  {
    id: 'fetch',
    skill: 'Remote synchronization',
    prompt: 'Update your local origin branch references without changing your current files or branch.',
    accepted: ['git fetch origin'],
    hint: 'Fetching downloads remote updates but does not merge them into your current branch.',
    explanation: 'git fetch origin updates remote-tracking references for origin.',
    prerequisites: 'Confirm origin is the intended remote.',
    consequence: 'Contacts the remote and updates local remote-tracking references only.',
    classification: 'Remote operation',
  },
  {
    id: 'push-upstream',
    skill: 'Publishing',
    prompt: 'Publish the current branch to its already configured upstream.',
    accepted: ['git push'],
    hint: 'When an upstream is configured, the shortest push form uses it.',
    explanation: 'git push sends local commits to the configured upstream if the update can be fast-forwarded.',
    prerequisites: 'Verify the remote, branch, tests, and commits; never force-push as a routine fix.',
    consequence: 'Changes a remote branch and may trigger its preview deployment.',
    classification: 'Remote operation',
  },
  {
    id: 'read-history',
    skill: 'History inspection',
    prompt: 'Show a compact list of recent commits on the current branch.',
    accepted: ['git log --oneline'],
    hint: 'The one-line option keeps each commit on a single summary line.',
    explanation: 'git log reads commit history without changing it.',
    prerequisites: 'Run inside a repository with at least one commit.',
    consequence: 'Read-only inspection.',
    classification: 'Read-only inspection',
  },
]

export function normalizeCommand(command) {
  let normalized = ''
  let quote = ''
  let pendingSpace = false
  for (const character of command.trim()) {
    if (quote) {
      normalized += character
      if (character === quote) quote = ''
    } else if (character === '"' || character === "'") {
      if (pendingSpace && normalized) normalized += ' '
      pendingSpace = false
      quote = character
      normalized += character
    } else if (/\s/.test(character)) {
      pendingSpace = true
    } else {
      if (pendingSpace && normalized) normalized += ' '
      pendingSpace = false
      normalized += character
    }
  }
  return normalized
}

export function checkCommandAnswer(prompt, answer) {
  const submitted = normalizeCommand(answer)
  const matched = prompt.accepted.some((accepted) => normalizeCommand(accepted) === submitted)
  return {
    correct: matched,
    submitted,
    accepted: prompt.accepted[0],
  }
}
