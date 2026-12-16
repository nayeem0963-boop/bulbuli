export const WORKFLOW_CHALLENGES = [
  {
    id: 'preview-branch',
    title: 'Test a remote preview branch',
    category: 'Branch safety',
    startingState: 'The remote preview branch exists. Your local repository is still on main, and its remote-tracking references may be stale.',
    objective: 'Check out the intended preview branch without publishing or overwriting local work, then verify the tested branch.',
    successCriteria: 'The local branch tracks the verified remote branch, the worktree is understood, and the preview result is tied to that branch.',
    summary: 'Fetching updates remote references; a tracking switch creates a local branch. Verify the branch and preview before reporting a result.',
    checkpoints: [
      {
        question: 'Before changing branches, what do you check?',
        hint: 'First protect local work and confirm the configured remote.',
        options: [
          { text: 'Inspect `git status`, `git branch -vv`, and `git remote -v`; preserve any local changes.', correct: true, feedback: 'Correct. This identifies the current branch, dirty files, upstreams, and intended remote.' },
          { text: 'Force-switch to the branch name and inspect later.', feedback: 'A forced switch risks overwriting work, and the branch may not exist locally yet.' },
          { text: 'Push the current branch to origin so the preview branch appears.', feedback: 'A push does not discover an existing remote branch and could publish to the wrong ref.' },
        ],
      },
      {
        question: 'The remote is correct and local work is safe. How do you refresh branch information?',
        hint: 'Fetching updates remote-tracking references without integrating them into the current branch.',
        options: [
          { text: 'Run `git fetch origin` and verify the exact `origin/<branch>` name.', correct: true, feedback: 'Correct. Fetch updates local knowledge of the remote and does not change the checked-out files.' },
          { text: 'Run `git pull` on main to bring preview changes into main.', feedback: 'Pull integrates changes into the current branch; that is not the goal of checking out a separate preview branch.' },
          { text: 'Run `git init` to recreate local branch metadata.', feedback: 'Reinitializing does not fetch remote refs and can complicate an existing repository.' },
        ],
      },
      {
        question: 'The verified remote-tracking branch is `origin/game-preview`. How should you check it out locally?',
        hint: 'Create a local branch with an upstream relationship to the fetched remote branch.',
        options: [
          { text: 'Run `git switch --track origin/game-preview`.', correct: true, feedback: 'Correct. This creates and switches to a local tracking branch without contacting or changing the remote.' },
          { text: 'Run `git switch game-preview` even though no local branch exists.', feedback: 'That form needs an existing local branch; use the verified remote-tracking ref to create the tracking branch.' },
          { text: 'Run `git push --force origin game-preview`.', feedback: 'That publishes/overwrites a remote ref; it is not a checkout operation.' },
        ],
      },
      {
        question: 'The branch is checked out. What verifies the exercise before you report it?',
        hint: 'Record which branch and commit you tested, plus the outcome of the relevant checks.',
        options: [
          { text: 'Check `git status` and the current branch, run the project’s documented checks, then verify the preview URL/build commit.', correct: true, feedback: 'Correct. The branch, worktree, checks, and deployed commit should all match the intended preview.' },
          { text: 'Assume the deployment is ready because the branch switch succeeded.', feedback: 'A successful switch proves only that the local branch changed; it does not prove a build or deployment succeeded.' },
          { text: 'Merge the preview branch to main as soon as the server starts.', feedback: 'A local server start is not release approval or a complete review.' },
        ],
      },
    ],
  },
  {
    id: 'ai-change-review',
    title: 'Review AI-generated changes before committing',
    category: 'AI-assisted development',
    startingState: 'An assistant edited a feature branch and says the tests pass. The worktree may contain generated or unrelated files.',
    objective: 'Independently inspect changes, validate them, and commit only reviewed files.',
    successCriteria: 'The branch and full diff are reviewed, relevant checks are rerun, and only intended changes are staged and committed.',
    summary: 'AI test claims do not replace repository inspection. Review the whole diff, verify tests, and stage only the intended files.',
    checkpoints: [
      {
        question: 'What do you verify before reviewing the code?',
        hint: 'Confirm the branch and discover every modified, staged, and untracked path.',
        options: [
          { text: 'Check `git status --short --branch` and confirm the repository root and target branch.', correct: true, feedback: 'Correct. This reveals the branch and the full set of changed and untracked paths.' },
          { text: 'Trust the assistant’s summary and skip the worktree check.', feedback: 'A summary may omit generated files or work performed on another branch.' },
          { text: 'Stage everything immediately so the diff is easier to view.', feedback: 'Staging everything can include unrelated work or secrets. Inspect before staging.' },
        ],
      },
      {
        question: 'How do you review the assistant’s edits?',
        hint: 'Inspect both unstaged and staged changes; look at new files and project-specific security or behavior risks.',
        options: [
          { text: 'Review `git diff`, `git diff --staged`, and untracked files; check behavior, tests, and unintended artifacts.', correct: true, feedback: 'Correct. The complete review includes staged, unstaged, and new files—not just the assistant’s summary.' },
          { text: 'Review only the changed line count.', feedback: 'A small change can still break behavior or expose sensitive data; counts do not validate the diff.' },
          { text: 'Review only files with familiar extensions.', feedback: 'Configuration, generated files, or unexpected artifacts can be important too.' },
        ],
      },
      {
        question: 'The diff is understood. What makes the test report trustworthy?',
        hint: 'Run focused checks in the current checkout and inspect their exit status and output.',
        options: [
          { text: 'Run the relevant tests and checks yourself in this worktree and confirm their output and exit status.', correct: true, feedback: 'Correct. This verifies the current code rather than relying solely on a reported result.' },
          { text: 'Assume the tests ran on this branch because the assistant says “passed.”', feedback: 'The report may refer to another state or omit skipped checks; verify locally.' },
          { text: 'Skip tests if the production build looks correct.', feedback: 'A build does not replace behavioral tests or repository-required checks.' },
        ],
      },
      {
        question: 'The checks pass. How do you prepare the commit?',
        hint: 'Stage only reviewed paths, inspect the staged diff, and confirm the branch before committing.',
        options: [
          { text: 'Stage the reviewed paths explicitly, inspect `git diff --staged`, then commit on the verified branch.', correct: true, feedback: 'Correct. Explicit staging and a final staged-diff check keep the commit scoped.' },
          { text: 'Use `git add .` without checking whether new files are expected.', feedback: 'That can include unrelated or sensitive files. Review status and stage deliberately.' },
          { text: 'Push the branch without a commit because tests passed.', feedback: 'A push publishes commits; uncommitted changes are not pushed.' },
        ],
      },
    ],
  },
  {
    id: 'merge-resolution',
    title: 'Resolve a merge conflict safely',
    category: 'Merge conflicts',
    startingState: 'A feature branch has conflicted with main in two source files. Some unrelated local edits are also present.',
    objective: 'Resolve the merge without losing unrelated work, validate all files, and finish the merge only after review.',
    successCriteria: 'Every conflicted path is resolved, markers are removed, tests pass, and the staged merge is reviewed.',
    summary: 'A conflict resolution is a code change: inspect both sides, preserve unrelated edits, test, stage only resolved paths, and commit.',
    checkpoints: [
      {
        question: 'Git stops during the merge. What is the first safe action?',
        hint: 'Inventory both merge state and local work before editing.',
        options: [
          { text: 'Run `git status` and inspect the merge state, every unmerged path, and the unrelated local edits.', correct: true, feedback: 'Correct. This shows which paths need resolution and what work must be preserved.' },
          { text: 'Run `git reset --hard` and start the merge over.', feedback: 'That can discard local changes and does not explain the conflict.' },
          { text: 'Run `git add .` so all conflicts disappear from status.', feedback: 'Adding files does not resolve conflict content and can stage unrelated edits.' },
        ],
      },
      {
        question: 'You understand the local and incoming versions. How do you resolve a source file?',
        hint: 'Create the intended final code; do not choose a side without understanding it.',
        options: [
          { text: 'Edit the file to the intended combined result and remove actual conflict markers.', correct: true, feedback: 'Correct. The resolution should preserve the required behavior from both sides.' },
          { text: 'Keep the first block in every file without reading the incoming changes.', feedback: 'Choosing one side blindly can discard required work.' },
          { text: 'Replace the file with an empty file to make Git accept it.', feedback: 'This loses implementation and is not a valid general resolution.' },
        ],
      },
      {
        question: 'The conflict markers are removed. What validates the resolution?',
        hint: 'Search for markers in affected files, inspect the code, and run relevant checks.',
        options: [
          { text: 'Search the affected files again, review the final code, and run focused tests/build checks.', correct: true, feedback: 'Correct. This catches leftover markers and behavior or syntax regressions.' },
          { text: 'Assume the editor’s syntax coloring proves the merge is correct.', feedback: 'Syntax highlighting is not a test and may not flag leftover markers in every file.' },
          { text: 'Push the merge before running tests to avoid losing the conflict state.', feedback: 'Publishing an unverified resolution can spread broken code; the merge is still local and recoverable.' },
        ],
      },
      {
        question: 'The resolved files pass checks. What is the final local step?',
        hint: 'Stage only resolved paths and inspect exactly what the merge commit will contain.',
        options: [
          { text: 'Stage the resolved paths, inspect the staged diff and status, then create the merge commit.', correct: true, feedback: 'Correct. The staged review ensures unrelated changes are not accidentally included.' },
          { text: 'Stage all repository files and commit without reviewing.', feedback: 'Unrelated local edits may be included; stage and inspect deliberately.' },
          { text: 'Abort the merge after committing the resolution.', feedback: 'Aborting discards the in-progress merge result; once verified, complete it with the merge commit.' },
        ],
      },
    ],
  },
  {
    id: 'production-release',
    title: 'Prepare a tested feature for production',
    category: 'Release safety',
    startingState: 'A feature is available on a preview branch. The release window is approaching, but production approval has not been recorded.',
    objective: 'Verify the tested change and release path without confusing preview readiness with production authorization.',
    successCriteria: 'The release is reviewed and tested on the intended commit; production integration occurs only through the approved process.',
    summary: 'Passing tests and a working preview are evidence of readiness, not approval. Confirm the target, review the diff, and follow the owner’s release process.',
    checkpoints: [
      {
        question: 'What do you verify before preparing the release?',
        hint: 'Tie test results and preview output to a specific branch and commit.',
        options: [
          { text: 'Confirm the feature branch, commit SHA, clean worktree, required test results, and preview deployment source.', correct: true, feedback: 'Correct. Release evidence must refer to the exact code being considered.' },
          { text: 'Assume the newest preview URL contains the latest commit.', feedback: 'A preview can be stale or built from another branch. Verify the deployed commit.' },
          { text: 'Change the production branch setting to the preview branch.', feedback: 'Deployment branch changes require authorization and can publish unapproved work.' },
        ],
      },
      {
        question: 'The commit matches the tested preview. What should the review cover?',
        hint: 'Review the complete diff, regressions, configuration, migration needs, and release notes.',
        options: [
          { text: 'Review the full diff and relevant impact, check required migrations/configuration, and document the release contents.', correct: true, feedback: 'Correct. A release review includes code and operational requirements, not only test status.' },
          { text: 'Review only the commit message.', feedback: 'A commit message does not reveal the implementation or operational impact.' },
          { text: 'Skip review because the branch passed tests.', feedback: 'Tests do not replace review, security checks, or release approval.' },
        ],
      },
      {
        question: 'The review is complete, but production approval is still pending. What next?',
        hint: 'Keep the work in preview until the authorized release decision is made.',
        options: [
          { text: 'Record the verified results and request the required approval; do not integrate into production yet.', correct: true, feedback: 'Correct. Readiness evidence should inform the approval decision without bypassing it.' },
          { text: 'Merge to main because the release window is close.', feedback: 'Schedule pressure does not substitute for explicit approval.' },
          { text: 'Push directly to the production deployment branch to get feedback.', feedback: 'A production deployment is not a safe review environment.' },
        ],
      },
      {
        question: 'Approval arrives through the agreed release process. How do you finish safely?',
        hint: 'Follow the authorized integration path and verify the resulting production commit and deployment.',
        options: [
          { text: 'Use the approved integration workflow, then verify the production commit and deployment result.', correct: true, feedback: 'Correct. The release should be traceable from approval to integrated commit and deployment.' },
          { text: 'Rewrite production history to make the feature appear as one commit.', feedback: 'History rewriting is unnecessary and can disrupt collaborators.' },
          { text: 'Assume a successful merge means the deployment also succeeded.', feedback: 'Integration and deployment are separate events; verify both.' },
        ],
      },
    ],
  },
  {
    id: 'local-server-recovery',
    title: 'Recover a local development server',
    category: 'Local development',
    startingState: 'The app does not start reliably. One attempt reports missing Vite; another reports a busy port.',
    objective: 'Separate dependency setup from port diagnosis and start one verified server instance.',
    successCriteria: 'The correct project dependencies are installed and the app is reachable from the expected server process.',
    summary: 'Fix project context and dependencies first, identify a port owner before stopping anything, then verify the actual served URL.',
    checkpoints: [
      {
        question: 'The command says Vite is missing. What should you verify first?',
        hint: 'Check that you are in the intended project root and that its manifest and lockfile are present.',
        options: [
          { text: 'Verify the current directory and project `package.json`/lockfile before installing.', correct: true, feedback: 'Correct. This avoids installing into the wrong folder or masking a checkout mistake.' },
          { text: 'Install Vite globally and run it from any directory.', feedback: 'A global version may not match the project and avoids the manifest diagnosis.' },
          { text: 'Delete the package lockfile.', feedback: 'The lockfile is part of reproducible dependency setup, not the cause by default.' },
        ],
      },
      {
        question: 'The intended root and lockfile are confirmed. What installs the project dependencies reproducibly?',
        hint: 'Use the package manager and lockfile already used by the repository.',
        options: [
          { text: 'Run `npm ci` in the project root, then retry its documented dev script.', correct: true, feedback: 'Correct. The clean install follows the lockfile and surfaces any manifest mismatch.' },
          { text: 'Copy `node_modules` from another app.', feedback: 'Dependencies and platform-specific packages may differ between projects.' },
          { text: 'Run `npm update` to upgrade everything before starting.', feedback: 'Updating versions is unrelated to a missing local install and may introduce changes.' },
        ],
      },
      {
        question: 'The server now reports EADDRINUSE. What must you identify?',
        hint: 'Find the listener on the reported port and identify its PID/application before stopping it.',
        options: [
          { text: 'Inspect the exact port with a platform-appropriate tool and identify which process owns it.', correct: true, feedback: 'Correct. The error indicates a bind conflict but does not identify which application is listening.' },
          { text: 'Stop every Node process on the computer.', feedback: 'That may interrupt unrelated development work; identify the port owner first.' },
          { text: 'Delete all lock files in the repository.', feedback: 'A port conflict and a stale Vite lock are different signals; inspect the reported issue.' },
        ],
      },
      {
        question: 'The listener is confirmed to be a stale server from this checkout. What is the safe recovery?',
        hint: 'Stop the verified process gracefully or choose another confirmed free port, then check the URL.',
        options: [
          { text: 'Stop that server from its terminal, start one instance, and verify the URL and app response.', correct: true, feedback: 'Correct. This avoids killing unrelated processes and confirms which server is active.' },
          { text: 'Force-kill all Node processes and assume the app is running.', feedback: 'Force-killing can lose work and does not verify that a server started.' },
          { text: 'Open the old URL and assume it points to the new build.', feedback: 'A browser tab can still show a stale server or cached page; verify the active process and build.' },
        ],
      },
    ],
  },
  {
    id: 'history-migration',
    title: 'Preserve history during a repository move',
    category: 'Repository migration',
    startingState: 'A team is moving a project to a new host. The destination already has an initial README commit, and collaborators use release tags.',
    objective: 'Plan a traceable migration that preserves branches and tags without overwriting destination history.',
    successCriteria: 'A backup exists, the branch/tag inventory is compared, the destination history is handled deliberately, and collaborators can verify the result.',
    summary: 'Repository migration is not a file copy. Inventory refs, preserve a backup, understand destination commits, and avoid mirror pushes to a non-empty remote without a coordinated plan.',
    checkpoints: [
      {
        question: 'What should the team do before transferring any refs?',
        hint: 'Create a recovery point and compare branches, tags, and the destination’s existing history.',
        options: [
          { text: 'Make a verified backup, inventory source branches/tags, and inspect the destination’s existing commits and collaborators.', correct: true, feedback: 'Correct. This establishes recoverability and reveals whether the destination can accept the source history safely.' },
          { text: 'Delete the destination README commit so it is empty.', feedback: 'The commit may contain useful work; inspect and coordinate before changing destination history.' },
          { text: 'Copy only the current working folder and skip Git history.', feedback: 'A file copy omits commits, branches, and tags that the migration is expected to preserve.' },
        ],
      },
      {
        question: 'The destination has a separate README commit. What must be decided before pushing?',
        hint: 'Do not assume the histories are compatible or overwrite-safe.',
        options: [
          { text: 'Coordinate whether to integrate the destination commit or use a clean destination; preserve both histories and document the chosen plan.', correct: true, feedback: 'Correct. The unrelated initial commit creates a history decision that should be explicit and recoverable.' },
          { text: 'Run `git push --mirror` immediately; it will merge the README automatically.', feedback: '`--mirror` copies refs and can delete destination refs; it does not merge unrelated histories.' },
          { text: 'Force-push the current branch over the destination without a backup.', feedback: 'This can overwrite destination history and lose the README commit or other refs.' },
        ],
      },
      {
        question: 'The team chooses to retain both histories. Which transfer plan is safer for a shared destination?',
        hint: 'Use ordinary branch and tag pushes after agreeing on how the unrelated README history will be integrated.',
        options: [
          { text: 'Integrate or otherwise account for the destination history, then push intended branches and tags normally and review any rejected refs.', correct: true, feedback: 'Correct. Normal pushes retain fast-forward protections and provide a chance to resolve ref conflicts deliberately.' },
          { text: 'Use `--mirror` against the existing destination to replace all refs.', feedback: 'Mirror updates can remove destination refs; it is unsuitable as an unreviewed default for a shared non-empty destination.' },
          { text: 'Upload a ZIP and tell collaborators to create new repositories.', feedback: 'A ZIP does not preserve commit history, branches, or tags.' },
        ],
      },
      {
        question: 'The transfer succeeds. What verifies history preservation?',
        hint: 'Compare branch and tag inventories, representative commit ancestry, and the ability to clone the new remote.',
        options: [
          { text: 'Compare source/destination branches and tags, inspect commit ancestry, test a fresh clone, and inform collaborators of the new remote.', correct: true, feedback: 'Correct. Verification should include refs, history, cloneability, and a clear collaborator handoff.' },
          { text: 'Check only that the repository page loads.', feedback: 'A reachable page does not prove that branches, tags, or history were preserved.' },
          { text: 'Delete the source immediately after the first push.', feedback: 'Keep the backup/source until migration and collaborator verification are complete.' },
        ],
      },
    ],
  },
]
