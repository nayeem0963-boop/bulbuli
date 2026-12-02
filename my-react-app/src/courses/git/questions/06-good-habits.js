// Level 6: Good Habits. Question format: see src/courses/README.md.
export default [
  {
    id: 'git-6-01', level: 6, topic: 'Secrets',
    question: `<p>Should you commit passwords or API keys to a repository?</p>`,
    options: [
      'No, anyone with access to the repository (or its history) could read them',
      'Yes, so teammates can find them',
      'Yes, if the repository is small',
      'Only on the main branch',
    ],
    correctIndex: 0,
    hint: 'Once a secret is in the history it is hard to take back.',
    lesson: `<h3>Keep secrets out</h3><p>Never commit passwords, tokens or private keys, even in a private repository. If one is committed by mistake, change the secret straight away.</p>`,
  },
  {
    id: 'git-6-02', level: 6, topic: '.gitignore',
    question: `<p>What is a <code>.gitignore</code> file for?</p>`,
    options: [
      'Ignoring all errors',
      'Hiding commits from GitHub',
      'Deleting old branches',
      'Listing files and folders that Git should not track',
    ],
    correctIndex: 3,
    hint: 'It tells Git what to leave alone.',
    lesson: `<h3>.gitignore</h3><pre><code>node_modules/
.env
*.log</code></pre><p>Use it for generated files, big folders and anything private.</p>`,
  },
  {
    id: 'git-6-03', level: 6, topic: 'git diff',
    question: `<p>Which command shows exactly which lines you changed but have not staged yet?</p>`,
    options: [
      'git changes',
      'git compare',
      'git lines',
      'git diff',
    ],
    correctIndex: 3,
    hint: 'It shows the difference.',
    lesson: `<h3>Review before you commit</h3><pre><code>git diff           # changes not yet staged
git diff --staged  # changes about to be committed</code></pre>`,
  },
  {
    id: 'git-6-04', level: 6, topic: 'Discarding changes',
    question: `<p>Which command discards your uncommitted changes to a file? (Careful: they cannot be recovered.)</p>`,
    options: [
      'git undo notes.txt',
      'git restore notes.txt',
      'git reset-file notes.txt',
      'git back notes.txt',
    ],
    correctIndex: 1,
    hint: 'It restores the file to its last committed version.',
    lesson: `<h3>Undoing</h3><pre><code>git restore notes.txt   # throw away uncommitted edits</code></pre><p>Work that is committed is much safer than work that is not.</p>`,
  },
  {
    id: 'git-6-05', level: 6, topic: 'git revert',
    question: `<p>What does <code>git revert</code> do?</p>`,
    options: [
      'Deletes the repository',
      'Creates a new commit that undoes an earlier commit',
      'Moves you to another branch',
      'Uploads to GitHub',
    ],
    correctIndex: 1,
    hint: 'The history stays; a new commit cancels the old one.',
    lesson: `<h3>Reverting</h3><pre><code>git revert abc1234</code></pre><p>This is safe on shared branches because it adds to the history instead of rewriting it.</p>`,
  },
  {
    id: 'git-6-06', level: 6, topic: 'Commit often',
    question: `<p>How often should you commit?</p>`,
    options: [
      'Only once, when the project is finished',
      'Never; use GitHub only',
      'Whenever you finish a small, working step',
      'Once a year',
    ],
    correctIndex: 2,
    hint: 'Frequent checkpoints are easy to go back to.',
    lesson: `<h3>Little and often</h3><p>Commit when something works, however small. Many small commits give you many places to return to.</p>`,
  },
]
