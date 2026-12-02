// Level 2: Your First Repository. Question format: see src/courses/README.md.
export default [
  {
    id: 'git-2-01', level: 2, topic: 'git init',
    question: `<p>Which command turns the current folder into a new Git repository?</p>`,
    options: [
      'git init',
      'git start',
      'git new',
      'git create',
    ],
    correctIndex: 0,
    hint: 'It initialises a repository.',
    lesson: `<h3>Starting a repo</h3><pre><code>mkdir my-site
cd my-site
git init</code></pre>`,
  },
  {
    id: 'git-2-02', level: 2, topic: 'git status',
    question: `<p>Which command shows which files are changed, staged or untracked?</p>`,
    options: [
      'git check',
      'git status',
      'git list',
      'git show-files',
    ],
    correctIndex: 1,
    hint: 'It reports the status of your working folder.',
    lesson: `<h3>git status</h3><p>Run it often. It tells you what changed and what to do next.</p><pre><code>git status</code></pre>`,
  },
  {
    id: 'git-2-03', level: 2, topic: 'git add',
    question: `<p>What does this command do?</p><pre><code>git add index.html</code></pre>`,
    options: [
      'Creates a new file called index.html',
      'Stages the file so it will be included in the next commit',
      'Uploads the file to GitHub',
      'Deletes the file',
    ],
    correctIndex: 1,
    hint: 'It adds the file to the next snapshot.',
    lesson: `<h3>Staging</h3><pre><code>git add index.html   # stage one file
git add .            # stage everything that changed</code></pre>`,
  },
  {
    id: 'git-2-04', level: 2, topic: 'git commit',
    question: `<p>Which command saves the staged changes with a message?</p>`,
    options: [
      'git save "Add homepage"',
      'git push "Add homepage"',
      'git commit -m "Add homepage"',
      'git add -m "Add homepage"',
    ],
    correctIndex: 2,
    hint: 'The -m flag gives the message.',
    lesson: `<h3>Committing</h3><pre><code>git add index.html
git commit -m "Add homepage"</code></pre>`,
  },
  {
    id: 'git-2-05', level: 2, topic: 'git log',
    question: `<p>Which command shows the history of commits?</p>`,
    options: [
      'git log',
      'git history',
      'git past',
      'git commits',
    ],
    correctIndex: 0,
    hint: 'Think of a ship\'s log.',
    lesson: `<h3>Looking back</h3><pre><code>git log
git log --oneline   # one short line per commit</code></pre>`,
  },
  {
    id: 'git-2-06', level: 2, topic: 'Staging area',
    question: `<p>What is the staging area?</p>`,
    options: [
      'A folder on GitHub',
      'A backup of deleted files',
      'A place where you collect the changes you want in your next commit',
      'A kind of branch',
    ],
    correctIndex: 2,
    hint: 'You choose what goes into each snapshot.',
    lesson: `<h3>Choose what to save</h3><p>Changing files, <strong>staging</strong> them and <strong>committing</strong> are three separate steps. Staging lets you build a commit from just the changes that belong together.</p>`,
  },
]
