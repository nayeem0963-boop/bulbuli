export const DEVELOPER_MISSIONS = [
  {
    id: 'learning-platform-conflict',
    title: 'Resolve a Learning Loft merge conflict',
    repository: 'Learning Loft',
    initialState: {
      branch: 'feature/course-card',
      workingTree: 'Merge stopped; CourseCard.jsx is unmerged. A separate local edit exists in README.md.',
      remote: 'origin/main and origin/feature/course-card',
      files: ['src/CourseCard.jsx', 'README.md'],
    },
    objective: 'Resolve the course-card conflict without including or losing the unrelated README edit.',
    successCriteria: 'The final component preserves the intended accessibility and new lesson summary; all conflicts are tested, staged narrowly, and committed.',
    summary: 'A safe resolution inspects both versions, preserves unrelated work, tests the result, and commits only resolved paths.',
    checkpoints: [
      {
        question: 'The merge has stopped. Which action gives you a safe inventory?',
        hint: 'Check the merge state and the unrelated edit before touching any file.',
        after: 'You listed the unmerged component and kept the README edit outside the merge resolution.',
        options: [
          { text: 'Run `git status`, inspect both conflict sides, and note the README edit separately.', correct: true, feedback: 'Correct. You know which file is conflicted and which local change must not be mixed into the merge.' },
          { text: 'Run `git add .` to clear all merge indicators.', feedback: 'Staging does not resolve the component and would include the unrelated README change.' },
          { text: 'Run `git reset --hard` and repeat the merge.', feedback: 'This can discard the README work and does not resolve the conflict.' },
        ],
      },
      {
        question: 'The incoming version adds a lesson summary; the current version includes an accessible heading. What resolution should you choose?',
        hint: 'Keep both required behaviors in one valid component, and remove only the actual conflict markers.',
        after: 'CourseCard.jsx contains one reviewed implementation with the accessible heading and lesson summary.',
        options: [
          { text: 'Combine the accessible heading and lesson summary in the final component, removing the full conflict block.', correct: true, feedback: 'Correct. The resolution preserves both intended changes instead of blindly selecting one side.' },
          { text: 'Keep only the incoming version without checking whether it removed the accessible heading.', feedback: 'That may drop required accessibility behavior.' },
          { text: 'Keep both conflict blocks and stage the file.', feedback: 'Conflict markers are not valid resolved source and must be removed.' },
        ],
      },
      {
        question: 'The component is edited. How do you complete the merge without committing README.md?',
        hint: 'Search for markers, run the focused check, and stage only the resolved component.',
        after: 'The component passes its checks and is staged by itself; the README edit remains separate.',
        options: [
          { text: 'Search for remaining markers, run the component tests/build check, stage only CourseCard.jsx, review the staged diff, then commit the merge.', correct: true, feedback: 'Correct. The targeted staging preserves the unrelated README work.' },
          { text: 'Run `git add .` and commit everything to avoid leaving a dirty tree.', feedback: 'The README edit is unrelated and should remain outside this merge commit.' },
          { text: 'Push the unresolved merge and let CI decide which code is correct.', feedback: 'The merge must be resolved and reviewed locally before publication.' },
        ],
      },
    ],
  },
  {
    id: 'game-preview-branch',
    title: 'Test a Pixel Dash preview branch',
    repository: 'Pixel Dash',
    initialState: {
      branch: 'main',
      workingTree: 'Clean; no local game-preview branch is listed yet.',
      remote: 'origin has game-preview, which contains a new level selector.',
      files: ['src/levels.js', 'src/LevelSelector.jsx', 'package.json'],
    },
    objective: 'Safely create a local tracking branch, test the game preview, and report the exact branch and result.',
    successCriteria: 'The local branch tracks origin/game-preview, relevant project checks pass, and the preview deployment matches the tested commit.',
    summary: 'The safe sequence is to fetch, create a tracking branch, run documented checks, and verify that the preview matches the tested commit.',
    checkpoints: [
      {
        question: 'Before changing branches, what should you establish?',
        hint: 'Confirm the remote and check that local work will not be overwritten.',
        after: 'The origin remote is confirmed and the worktree is clean.',
        options: [
          { text: 'Inspect `git status`, `git remote -v`, and the current branch.', correct: true, feedback: 'Correct. You know the repository state and intended remote before switching.' },
          { text: 'Assume `origin` points to Pixel Dash and force-switch.', feedback: 'Verify the remote and protect local changes before changing branches.' },
          { text: 'Create a new local branch named main-preview without inspecting remotes.', feedback: 'A new local branch would not use the already existing remote branch.' },
        ],
      },
      {
        question: 'The worktree is clean and origin is correct. How do you get the latest branch reference?',
        hint: 'Fetch without integrating changes into main.',
        after: 'The remote-tracking ref origin/game-preview is available locally.',
        options: [
          { text: 'Run `git fetch origin`, then verify `origin/game-preview` appears in the remote branch list.', correct: true, feedback: 'Correct. Fetch updates the remote-tracking reference without changing checked-out files.' },
          { text: 'Run `git pull origin game-preview` while on main.', feedback: 'That would integrate preview commits into main rather than create a separate local branch.' },
          { text: 'Run `git push origin game-preview` to download it.', feedback: 'Push publishes local commits; fetch downloads remote refs.' },
        ],
      },
      {
        question: 'The remote-tracking branch is visible. What creates a local branch connected to it?',
        hint: 'Use the tracking form with the exact fetched ref.',
        after: 'The local game-preview branch tracks origin/game-preview.',
        options: [
          { text: 'Run `git switch --track origin/game-preview`.', correct: true, feedback: 'Correct. This creates and checks out a local branch with the intended upstream.' },
          { text: 'Run `git branch -D game-preview`.', feedback: 'Deleting a branch does not create or track the remote branch.' },
          { text: 'Run `git push --force origin main:game-preview`.', feedback: 'That would publish main to the remote preview branch and could overwrite work.' },
        ],
      },
      {
        question: 'The branch is checked out. What makes your test report reliable?',
        hint: 'Record the branch/commit and verify both local checks and the deployed preview source.',
        after: 'Local checks and the preview deployment are linked to the same game-preview commit.',
        options: [
          { text: 'Check status and branch, run the documented checks, then verify the preview build’s branch and commit SHA.', correct: true, feedback: 'Correct. This distinguishes a local checkout from a successful preview build of that exact commit.' },
          { text: 'Report success as soon as the branch switch returns without an error.', feedback: 'A successful switch does not run tests or deploy the branch.' },
          { text: 'Merge game-preview into main before opening the game.', feedback: 'Testing should happen on the preview branch; merging is a separate release decision.' },
        ],
      },
    ],
  },
  {
    id: 'oversized-game-repo',
    title: 'Diagnose an oversized Sky Hop repository',
    repository: 'Sky Hop',
    initialState: {
      branch: 'feature/new-world',
      workingTree: 'A 240 MB cinematic asset was deleted in the latest commit, but the push is still rejected.',
      remote: 'origin enforces a per-file size limit; teammates already have the feature history.',
      files: ['assets/cinematic/world-intro.mp4', 'src/worlds.js'],
    },
    objective: 'Identify why the rejection persists and choose a storage or history plan that preserves teammates’ work.',
    successCriteria: 'The object’s history and sharing status are understood, a backup is preserved, and any migration/rewrite is coordinated.',
    summary: 'Deleting the current file does not remove a reachable historical object; preserve a backup and coordinate supported storage or history changes.',
    checkpoints: [
      {
        question: 'The current file is gone, but the remote still rejects the push. What should you inspect?',
        hint: 'A later deletion does not remove a blob from earlier commits.',
        after: 'The rejected asset is confirmed in an earlier reachable commit, and the feature history is shared.',
        options: [
          { text: 'Inspect the rejected path and commit history, confirm the host limit, and check whether teammates already use those commits.', correct: true, feedback: 'Correct. This distinguishes a current-file issue from a reachable historical object and establishes collaboration impact.' },
          { text: 'Rename the file and retry; the historical copy will no longer count.', feedback: 'Renaming does not remove the earlier object from history.' },
          { text: 'Assume the host is wrong because the asset was deleted from the latest tree.', feedback: 'The rejection can be correct because earlier reachable commits still contain the object.' },
        ],
      },
      {
        question: 'The asset is needed by the game and the commits are shared. What is the responsible next plan?',
        hint: 'Choose storage based on the host’s support and coordinate before rewriting shared history.',
        after: 'The team has a backup and an agreed large-file storage or history-rewrite plan.',
        options: [
          { text: 'Preserve a backup, evaluate the host’s Git LFS/support options, and coordinate any history rewrite with collaborators.', correct: true, feedback: 'Correct. A storage migration or rewrite needs recovery planning and coordination when history is shared.' },
          { text: 'Force-push rewritten history immediately so the rejection disappears.', feedback: 'That can disrupt teammates and discard remote work; coordinate and back up first.' },
          { text: 'Delete the source asset and tell the team the repository is fixed.', feedback: 'The asset may be required, and deleting the working-tree copy does not remove historical blobs.' },
        ],
      },
      {
        question: 'The team agrees to migrate the asset to the supported large-file workflow. What verifies the repair?',
        hint: 'Verify the new commits/history and confirm the remote accepts the intended push.',
        after: 'The new history/storage plan is verified, and the team has instructions to synchronize safely.',
        options: [
          { text: 'Follow the approved migration steps, verify the resulting refs and large-file tracking, then push normally and confirm the remote result.', correct: true, feedback: 'Correct. Normal publication plus remote verification shows whether the repository policy is satisfied.' },
          { text: 'Use `git push --mirror` against origin to clean every remote reference.', feedback: 'Mirror pushes can delete remote refs and are not a large-file cleanup shortcut.' },
          { text: 'Stop checking because the asset appears in LFS locally.', feedback: 'Local configuration does not prove that the migration or remote push succeeded.' },
        ],
      },
    ],
  },
  {
    id: 'dev-server-conflict',
    title: 'Repair a development server conflict',
    repository: 'Garden Planner',
    initialState: {
      branch: 'feature/map',
      workingTree: 'The app files are unchanged. Vite reports EADDRINUSE on port 5173 and another-process information.',
      remote: 'No remote operation is needed for this local troubleshooting task.',
      files: ['package.json', 'vite.config.js', 'src/Map.jsx'],
    },
    objective: 'Identify the actual port owner, stop only a verified stale process, and confirm the correct app is served.',
    successCriteria: 'The process owner is understood, unrelated processes remain untouched, and one confirmed development URL serves the feature.',
    summary: 'Treat the port error as evidence of a bind conflict, identify the process, stop only a verified stale project server, and check the active URL.',
    checkpoints: [
      {
        question: 'What does EADDRINUSE establish, and what does it not establish?',
        hint: 'The error names a binding conflict, not the identity or safety of the listener.',
        after: 'Port 5173 is occupied; the owning application is not assumed.',
        options: [
          { text: 'Port 5173 could not be bound; inspect the listener and identify its PID/application before stopping anything.', correct: true, feedback: 'Correct. The error confirms the port conflict but not whether the listener is a stale Garden Planner server.' },
          { text: 'It proves every Node process is stale and can be terminated.', feedback: 'The error identifies a port conflict, not all Node processes or their purpose.' },
          { text: 'It proves the project source is corrupt.', feedback: 'A port binding issue does not establish a source-code problem.' },
        ],
      },
      {
        question: 'The listener is identified as this same project’s earlier Vite process. How should you stop it?',
        hint: 'Use the running process’s normal terminal/session control when possible.',
        after: 'Only the verified stale Vite process from this checkout has been stopped.',
        options: [
          { text: 'Stop that instance from its owning terminal gracefully, then confirm port 5173 is free.', correct: true, feedback: 'Correct. The action is limited to the identified process and is verified afterward.' },
          { text: 'Force-kill every Node.js process to be certain.', feedback: 'This can terminate unrelated projects and lose work.' },
          { text: 'Delete source files until the listener exits.', feedback: 'Deleting source does not release a port and risks project damage.' },
        ],
      },
      {
        question: 'The port is free. What confirms the repair?',
        hint: 'Start only one instance and verify the actual process, URL, and page response.',
        after: 'One Vite instance serves the expected Garden Planner feature URL.',
        options: [
          { text: 'Start the documented dev command once, record the reported URL, and verify that it serves the expected feature build.', correct: true, feedback: 'Correct. This checks both server startup and that the browser is viewing the intended app.' },
          { text: 'Open the old browser tab and assume it refreshed.', feedback: 'An old tab may still show a stale server or cached output.' },
          { text: 'Change the production hosting port to 5173.', feedback: 'This is a local development issue; production settings are unrelated.' },
        ],
      },
    ],
  },
  {
    id: 'assistant-path',
    title: 'Resolve an AI assistant PATH mismatch',
    repository: 'Studio Notes',
    initialState: {
      branch: 'main',
      workingTree: 'No project files are changed. PowerShell resolves `claude`; a newly opened Git Bash does not.',
      remote: 'No Git remote changes are needed to diagnose shell PATH.',
      files: ['package.json', 'README.md'],
    },
    objective: 'Compare shell command resolution, make a targeted configuration change only if supported by evidence, and verify it.',
    successCriteria: 'The executable path is understood for both shells, the change is reversible, and a fresh Git Bash session resolves the intended executable.',
    summary: 'Compare shell environments before editing configuration, add only a verified executable directory, and validate it in a fresh session.',
    checkpoints: [
      {
        question: 'PowerShell finds `claude`, but Git Bash does not. What is the first diagnostic?',
        hint: 'Check the resolved executable and PATH in each shell; do not assume one shared environment.',
        after: 'PowerShell’s resolved executable directory is compared with Git Bash PATH and command lookup.',
        options: [
          { text: 'Use `Get-Command claude` or `where.exe claude` in PowerShell and `command -v claude` plus PATH inspection in Git Bash.', correct: true, feedback: 'Correct. This confirms whether the executable is installed and which environment cannot find its directory.' },
          { text: 'Reinstall the tool and remove all existing copies before checking.', feedback: 'The installation may be fine; first compare command resolution in both shells.' },
          { text: 'Copy the entire Windows PATH to `.bashrc`.', feedback: 'This can create duplicate or incompatible entries; identify the one required directory first.' },
        ],
      },
      {
        question: 'The executable exists, and only its install directory is missing from Git Bash PATH. What change is appropriate?',
        hint: 'Make a reversible, narrowly scoped edit to the documented Git Bash startup configuration.',
        after: 'Only the verified executable directory is added to the appropriate Git Bash startup configuration.',
        options: [
          { text: 'Add that verified directory to the appropriate Git Bash startup file, following its path syntax and existing conventions.', correct: true, feedback: 'Correct. A minimal targeted change avoids copying unrelated environment settings.' },
          { text: 'Add every directory from PowerShell’s PATH without checking shell syntax.', feedback: 'The shells use different path conventions and may not need most Windows entries.' },
          { text: 'Commit the executable and user PATH into the project repository.', feedback: 'Machine-specific tool installation and paths do not belong in shared project content.' },
        ],
      },
      {
        question: 'The startup configuration was saved. How do you verify it?',
        hint: 'A running shell does not automatically reload startup settings.',
        after: 'A fresh Git Bash session resolves the expected executable and version.',
        options: [
          { text: 'Open a new Git Bash session and run `command -v claude` plus the tool’s documented version/help check.', correct: true, feedback: 'Correct. A fresh shell loads the startup configuration and verifies command resolution.' },
          { text: 'Assume it worked because the file was saved.', feedback: 'Saving the file does not prove the shell parsed the path or can execute the tool.' },
          { text: 'Restart Windows immediately without checking the shell.', feedback: 'A fresh shell is a smaller and more informative verification step.' },
        ],
      },
    ],
  },
  {
    id: 'review-ai-code',
    title: 'Review AI-generated code before commit',
    repository: 'Calm Calendar',
    initialState: {
      branch: 'feature/reminders',
      workingTree: 'Four tracked files changed, one untracked test fixture, and a generated dist/ file. The assistant says all tests passed.',
      remote: 'origin/feature/reminders is configured; no push is authorized yet.',
      files: ['src/reminders.js', 'src/reminders.test.js', 'package.json', 'dist/app.js', 'test/fixtures/reminder.json'],
    },
    objective: 'Independently verify the generated changes and stage only intended source and test files.',
    successCriteria: 'The full diff is reviewed, tests run on the current checkout, generated output is excluded, and the staged commit is scoped.',
    summary: 'Check branch and worktree status, review tracked and untracked changes, run the tests yourself, and stage only reviewed source files.',
    checkpoints: [
      {
        question: 'What do you check before trusting the assistant’s summary?',
        hint: 'Start with branch identity and all modified/untracked paths.',
        after: 'The feature branch and all five changed/untracked paths are inventoried.',
        options: [
          { text: 'Run `git status --short --branch` and confirm this is the expected repository and feature branch.', correct: true, feedback: 'Correct. You now know what changed and where the changes are located.' },
          { text: 'Push immediately because the assistant says tests passed.', feedback: 'Tests do not establish that the right branch or files were changed.' },
          { text: 'Run `git add .` to make the status easier to read.', feedback: 'This could stage generated output or unrelated files before you review them.' },
        ],
      },
      {
        question: 'The status includes `dist/app.js`. What should you do?',
        hint: 'Check project policy and the diff to distinguish source from generated build output.',
        after: 'The generated dist file is excluded; source and test changes are reviewed individually.',
        options: [
          { text: 'Inspect the repository’s build/output policy and the diff; exclude generated output unless the project explicitly tracks it.', correct: true, feedback: 'Correct. Generated files should not be committed by default if the project treats them as build output.' },
          { text: 'Include it automatically because it changed alongside source.', feedback: 'Build output can be large or stale and may be intentionally untracked.' },
          { text: 'Delete the entire dist directory without checking project conventions.', feedback: 'Generated output may be required or tracked in some projects; inspect policy and scope first.' },
        ],
      },
      {
        question: 'How do you validate the assistant’s claimed test result?',
        hint: 'Run the relevant checks yourself against the current branch and inspect their exit status.',
        after: 'The relevant tests pass on the current feature branch and their output is recorded.',
        options: [
          { text: 'Run the documented focused tests and checks in this checkout, then inspect the output and exit status.', correct: true, feedback: 'Correct. This ties the result to the current code and branch.' },
          { text: 'Copy the assistant’s text into the pull request as proof.', feedback: 'A report is not a substitute for verifiable command output and current repository state.' },
          { text: 'Skip tests because the test file itself changed.', feedback: 'Tests should be run after edits; changed tests need particular scrutiny.' },
        ],
      },
      {
        question: 'Checks pass. What belongs in the commit?',
        hint: 'Stage explicit reviewed paths, inspect the staged diff, and do not publish without approval.',
        after: 'Only reviewed source and test files are staged; generated output remains out of the commit.',
        options: [
          { text: 'Stage only the reviewed source and test paths, inspect `git diff --staged`, then commit on the verified branch.', correct: true, feedback: 'Correct. Explicit path staging prevents generated output from slipping into the commit.' },
          { text: 'Stage everything and push to origin to prove the work is done.', feedback: 'The task has no push authorization, and staging everything ignores the generated output finding.' },
          { text: 'Commit the test result text instead of the code.', feedback: 'A test report does not contain the implementation; commit the reviewed code changes.' },
        ],
      },
    ],
  },
  {
    id: 'tested-feature-release',
    title: 'Prepare a tested feature for production',
    repository: 'Bright Blocks',
    initialState: {
      branch: 'feature/scoreboard',
      workingTree: 'Clean. A preview deployment succeeded on commit d31a8c; no production approval is recorded.',
      remote: 'origin has feature/scoreboard and main; deployment platform uses main for production.',
      files: ['src/scoreboard.js', 'src/scoreboard.test.js', 'docs/release-notes.md'],
    },
    objective: 'Establish exactly what was tested, complete review, and keep production separate until approval.',
    successCriteria: 'The release candidate is traceable to a tested commit, checks and review are complete, and integration follows explicit release approval.',
    summary: 'Verify the preview commit and checks, review the complete change, and wait for approval before using the production integration path.',
    checkpoints: [
      {
        question: 'What ties the successful preview to the candidate feature?',
        hint: 'Compare the deployed commit SHA with the feature branch and local tested commit.',
        after: 'The preview deployment and local test run both refer to commit d31a8c on feature/scoreboard.',
        options: [
          { text: 'Verify the deployment branch and commit SHA, then compare them with the tested local feature commit.', correct: true, feedback: 'Correct. A URL alone does not establish which code was deployed.' },
          { text: 'Assume the preview is current because its status says successful.', feedback: 'A successful build can still be for an older or different commit.' },
          { text: 'Change the production branch setting to feature/scoreboard.', feedback: 'The task requires readiness evidence, not a production configuration change.' },
        ],
      },
      {
        question: 'The commit matches. What does final code review include?',
        hint: 'Inspect the complete diff, test coverage, release notes, and operational effects.',
        after: 'The implementation, tests, and release notes are reviewed with no unresolved issues.',
        options: [
          { text: 'Review the complete diff and tests, check for unintended files or config changes, and verify release notes.', correct: true, feedback: 'Correct. A release review covers the whole change, not only the preview status.' },
          { text: 'Review only the changed file count.', feedback: 'Counts do not explain behavior, risk, or deployment impact.' },
          { text: 'Skip review because the preview passed.', feedback: 'Preview success does not replace code review or release approval.' },
        ],
      },
      {
        question: 'Review and checks are complete, but approval is pending. What should you do?',
        hint: 'Readiness is not authorization to integrate into production.',
        after: 'The verified release evidence is ready for the approver; main and production remain unchanged.',
        options: [
          { text: 'Record the commit, checks, and preview result, then wait for the required approval.', correct: true, feedback: 'Correct. Production remains separate until the authorized decision is made.' },
          { text: 'Merge to main because all checks passed.', feedback: 'Passing checks do not substitute for the required explicit approval.' },
          { text: 'Push directly to the production deployment branch for final validation.', feedback: 'Production is not a preview environment; use the approved release process.' },
        ],
      },
    ],
  },
  {
    id: 'history-preserving-migration',
    title: 'Plan a history-preserving repository migration',
    repository: 'Open Orchard',
    initialState: {
      branch: 'main',
      workingTree: 'Clean. Source has several release tags and active feature branches.',
      remote: 'The new host already contains a starter README commit and is shared with two collaborators.',
      files: ['README.md', 'src/', 'release tags v1.0 and v1.1'],
    },
    objective: 'Move the repository while preserving source history, branches, tags, and the destination’s existing work.',
    successCriteria: 'A backup and ref inventory exist, the starter commit is accounted for, intended refs are transferred safely, and collaborators verify a fresh clone.',
    summary: 'Preserve a backup, inventory branches and tags, coordinate unrelated destination history, use ordinary ref updates, and verify the migration.',
    checkpoints: [
      {
        question: 'What should you record before connecting the new host?',
        hint: 'Make the migration recoverable and inventory all refs and collaborators.',
        after: 'A verified backup and source branch/tag inventory are available.',
        options: [
          { text: 'Create a verified backup and inventory source branches, tags, remotes, and active collaborators.', correct: true, feedback: 'Correct. This provides a recovery point and a baseline for checking what moved.' },
          { text: 'Delete the source remote to avoid accidentally using it.', feedback: 'Removing the source before verifying the migration can cut off recovery and history comparison.' },
          { text: 'Copy only the current files and assume tags will appear on the new host.', feedback: 'File copies do not preserve commit history, branches, or tags.' },
        ],
      },
      {
        question: 'The new host contains its own README commit. What is the next decision?',
        hint: 'A push may be rejected because histories differ; do not overwrite the destination blindly.',
        after: 'The collaborators agree how the starter commit will be preserved or integrated.',
        options: [
          { text: 'Inspect the destination commit and agree with collaborators whether to integrate it or start with an empty destination.', correct: true, feedback: 'Correct. The unrelated commit is existing work and must be accounted for explicitly.' },
          { text: 'Use `git push --mirror` immediately to remove all destination refs.', feedback: 'A mirror push can delete refs and will not merge the README commit.' },
          { text: 'Force-push the source over the starter commit without a backup.', feedback: 'This risks losing destination work and bypasses normal push protections.' },
        ],
      },
      {
        question: 'The destination plan is agreed and preserves both histories. How should refs be transferred?',
        hint: 'Push intended branches and tags normally; review any non-fast-forward rejection.',
        after: 'The intended branches and tags are transferred without an unreviewed force or mirror update.',
        options: [
          { text: 'Push the intended branches and tags normally after the history plan is applied, and investigate any rejected ref.', correct: true, feedback: 'Correct. Ordinary pushes preserve fast-forward checks and expose conflicts for review.' },
          { text: 'Force-update every branch so the source always wins.', feedback: 'This can overwrite destination work and collaborator refs.' },
          { text: 'Upload a ZIP and ask collaborators to recreate all tags manually.', feedback: 'That loses the original commit ancestry and is error-prone.' },
        ],
      },
      {
        question: 'The push reports success. How do you close the migration?',
        hint: 'Compare refs/history and test a fresh clone before telling everyone to switch remotes.',
        after: 'The new host’s branches/tags and representative history match expectations; collaborators have a verified handoff.',
        options: [
          { text: 'Compare branches and tags, inspect representative ancestry, test a fresh clone, and send collaborators the verified new remote instructions.', correct: true, feedback: 'Correct. A successful push is not complete validation; check the resulting repository and handoff.' },
          { text: 'Delete all source backups immediately after the push.', feedback: 'Retain the source/backup until the migration is verified and collaborators can work from the new host.' },
          { text: 'Check only that the new repository page is public.', feedback: 'Visibility does not prove that history or refs were preserved.' },
        ],
      },
    ],
  },
]
