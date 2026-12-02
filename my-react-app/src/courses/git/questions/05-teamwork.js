// Level 5: Pull Requests & Teamwork. Question format: see src/courses/README.md.
export default [
  {
    id: 'git-5-01', level: 5, topic: 'Pull requests',
    question: `<p>What is a pull request?</p>`,
    options: [
      'A request to review and merge your branch\'s changes into another branch',
      'A command that downloads files',
      'A bug report',
      'A request for GitHub to delete a branch',
    ],
    correctIndex: 0,
    hint: 'It asks the team to pull your changes in.',
    lesson: `<h3>Pull requests</h3><p>You push a branch, open a pull request on GitHub, and teammates review the changes, comment, and approve before the merge.</p>`,
  },
  {
    id: 'git-5-02', level: 5, topic: 'Code review',
    question: `<p>Why do teams review code in pull requests?</p>`,
    options: [
      'To slow people down on purpose',
      'To make files smaller',
      'To catch mistakes and share knowledge before changes are merged',
      'Because Git requires two commits',
    ],
    correctIndex: 2,
    hint: 'Fresh eyes spot things the author missed.',
    lesson: `<h3>Reviews</h3><p>A second person reading your changes finds bugs early, suggests simpler ideas, and learns what is changing. Be kind and specific when you comment.</p>`,
  },
  {
    id: 'git-5-03', level: 5, topic: 'Issues',
    question: `<p>What are GitHub issues used for?</p>`,
    options: [
      'Storing images',
      'Running code',
      'Hosting websites only',
      'Tracking bugs, tasks and ideas',
    ],
    correctIndex: 3,
    hint: 'They are a to-do list for the project.',
    lesson: `<h3>Issues</h3><p>Open an issue to report a bug or suggest a feature. You can discuss it, assign it, and link a pull request that fixes it.</p>`,
  },
  {
    id: 'git-5-04', level: 5, topic: 'Commit messages',
    question: `<p>Which commit message is the most helpful?</p>`,
    options: [
      'Fix login button not responding on mobile',
      'stuff',
      'fixed it',
      'asdf',
    ],
    correctIndex: 0,
    hint: 'A message should say what changed and why.',
    lesson: `<h3>Good messages</h3><p>Start with a short verb phrase that describes the change. Future you will thank present you.</p><pre><code>Add dark mode toggle
Fix typo in README
Remove unused image</code></pre>`,
  },
  {
    id: 'git-5-05', level: 5, topic: 'Small commits',
    question: `<p>Why are small, focused commits better than one huge commit?</p>`,
    options: [
      'Git refuses large commits',
      'They use less electricity',
      'They hide mistakes',
      'They are easier to review, understand and undo',
    ],
    correctIndex: 3,
    hint: 'Think about finding one change in a 2,000-line commit.',
    lesson: `<h3>One idea per commit</h3><p>If each commit does one thing, a problem can be traced to its commit, and that commit can be undone without losing anything else.</p>`,
  },
  {
    id: 'git-5-06', level: 5, topic: 'Rejected push',
    question: `<p>Your push is rejected because the remote has new commits you do not have. What is a sensible next step?</p>`,
    options: [
      'Pull the new commits, resolve any conflicts, then push again',
      'Delete the repository and start again',
      'Force-push to overwrite everyone\'s work',
      'Ignore it; the push worked anyway',
    ],
    correctIndex: 0,
    hint: 'First bring your branch up to date.',
    lesson: `<h3>Stay up to date</h3><pre><code>git pull
# fix any conflicts, commit
git push</code></pre><p class="tip">💡 Force-pushing can erase teammates' work. Avoid it on shared branches.</p>`,
  },
]
