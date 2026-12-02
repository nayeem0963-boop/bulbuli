// Level 3: Branches. Question format: see src/courses/README.md.
export default [
  {
    id: 'git-3-01', level: 3, topic: 'What is a branch',
    question: `<p>What is a branch?</p>`,
    options: [
      'A separate line of work, so you can try changes without affecting main',
      'A copy of the project on GitHub',
      'A deleted commit',
      'A type of file',
    ],
    correctIndex: 0,
    hint: 'Branches let you experiment safely.',
    lesson: `<h3>Branches</h3><p>A branch is an independent line of commits. Work on a new feature in its own branch, and merge it back when it is ready.</p>`,
  },
  {
    id: 'git-3-02', level: 3, topic: 'Creating a branch',
    question: `<p>Which command creates a branch called <code>feature</code> and switches to it?</p>`,
    options: [
      'git make feature',
      'git branch -x feature',
      'git switch feature --create-new',
      'git switch -c feature',
    ],
    correctIndex: 3,
    hint: 'switch changes branch; -c means create.',
    lesson: `<h3>Switching branches</h3><pre><code>git switch -c feature   # create and switch
git switch main         # go back</code></pre>`,
  },
  {
    id: 'git-3-03', level: 3, topic: 'Listing branches',
    question: `<p>Which command lists your local branches?</p>`,
    options: [
      'git branches',
      'git branch',
      'git list',
      'git show branch',
    ],
    correctIndex: 1,
    hint: 'It is the noun itself.',
    lesson: `<h3>See your branches</h3><pre><code>git branch
#   main
# * feature   (the * marks where you are)</code></pre>`,
  },
  {
    id: 'git-3-04', level: 3, topic: 'Merging',
    question: `<p>You are on <code>main</code>. Which command brings the changes from <code>feature</code> into it?</p>`,
    options: [
      'git add feature',
      'git combine feature',
      'git join feature',
      'git merge feature',
    ],
    correctIndex: 3,
    hint: 'You merge the other branch into the one you are on.',
    lesson: `<h3>Merging</h3><pre><code>git switch main
git merge feature</code></pre>`,
  },
  {
    id: 'git-3-05', level: 3, topic: 'The main branch',
    question: `<p>What is the <code>main</code> branch usually used for?</p>`,
    options: [
      'Experimental changes only',
      'Storing deleted files',
      'The stable version of the project',
      'Backups of GitHub',
    ],
    correctIndex: 2,
    hint: 'It is the version everyone relies on.',
    lesson: `<h3>Keep main healthy</h3><p>Teams keep <code>main</code> working and do new work on separate branches, merging only when the work is tested.</p>`,
  },
  {
    id: 'git-3-06', level: 3, topic: 'Merge conflicts',
    question: `<p>When does a merge conflict happen?</p>`,
    options: [
      'When a file is too large',
      'When you forget to commit',
      'When GitHub is offline',
      'When two branches changed the same lines and Git cannot choose between them',
    ],
    correctIndex: 3,
    hint: 'Git is asking a person to decide.',
    lesson: `<h3>Resolving a conflict</h3><p>Git marks the clashing lines in the file. Edit the file to keep what you want, remove the markers, then stage and commit.</p><pre><code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
your version
=======
their version
&gt;&gt;&gt;&gt;&gt;&gt;&gt; feature</code></pre>`,
  },
]
