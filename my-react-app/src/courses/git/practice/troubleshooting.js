export const TROUBLESHOOTING_CASES = [
  {
    id: 'claude-path',
    title: 'Claude Code is missing in Git Bash',
    category: 'Shell environments',
    symptom: 'PowerShell recognizes `claude`, but Git Bash says the command was not found.',
    facts: [
      'The command works in the reported PowerShell session.',
      'Git Bash and PowerShell can receive different PATH values.',
    ],
    possibleCauses: [
      'The executable directory is missing from Git Bash PATH.',
      'The shell was opened before an installation or PATH change.',
      'The command resolves through a PowerShell-specific alias or shim.',
    ],
    checkpoints: [
      {
        title: 'Diagnose before changing PATH',
        question: 'What is the safest next check?',
        hint: 'Compare command resolution and PATH in each shell before editing configuration.',
        options: [
          {
            text: 'Compare `where.exe claude` in PowerShell with `command -v claude` and PATH in Git Bash.',
            correct: true,
            feedback: 'Correct. This checks what each shell can resolve without changing either environment.',
          },
          {
            text: 'Reinstall Claude Code immediately, then delete the old install folders.',
            feedback: 'This assumes a broken installation. First establish whether Git Bash simply has a different PATH.',
          },
          {
            text: 'Add every folder from the Windows PATH to `.bashrc`.',
            feedback: 'Copying the entire PATH can introduce duplicates and incompatible entries. Identify the specific executable directory first.',
          },
        ],
      },
      {
        title: 'Choose a targeted fix',
        question: 'The executable is installed and PowerShell shows its directory, but that directory is absent from Git Bash PATH. What next?',
        hint: 'Use the actual install location, add only that directory through the documented shell setup, and open a fresh shell.',
        options: [
          {
            text: 'Add the verified executable directory to the appropriate Git Bash startup configuration, then open a new Git Bash session and re-check.',
            correct: true,
            feedback: 'Correct. A targeted PATH update is reversible and a fresh session verifies that the startup configuration loaded.',
          },
          {
            text: 'Copy the executable into the repository and commit it.',
            feedback: 'Tool installations do not belong in the project repository, and this does not repair command discovery.',
          },
          {
            text: 'Run `git config --global core.autocrlf true`; Git will then find the executable.',
            feedback: 'Git line-ending configuration does not control shell executable lookup.',
          },
        ],
      },
    ],
    summary: 'Shells can have different environments. Compare resolution and PATH first, then make one targeted, reversible change and verify it in a new shell.',
  },
  {
    id: 'remote-preview',
    title: 'Remote preview branch is not local',
    category: 'Branches and remotes',
    symptom: 'A teammate confirms that `origin/pro-coder-2-preview` exists, but `git switch pro-coder-2-preview` says the branch is unknown.',
    facts: [
      'A remote branch is reported to exist.',
      'The local branch name is not currently recognized.',
    ],
    possibleCauses: [
      'The local remote-tracking references are stale.',
      'The local branch has not been created to track the remote branch.',
      'The configured remote name or exact branch spelling differs.',
    ],
    checkpoints: [
      {
        title: 'Inspect the local view',
        question: 'What should you verify before creating a local branch?',
        hint: 'Check the configured remotes and local remote-tracking branch list.',
        options: [
          { text: 'Run `git remote -v` and `git branch -r` to inspect the remote name and known remote branches.', correct: true, feedback: 'Correct. These read-only checks establish which remote and remote-tracking names are available locally.' },
          { text: 'Rename the current branch to `pro-coder-2-preview` without checking the remote.', feedback: 'Renaming the current branch does not connect it to the remote branch and may rename the wrong work.' },
          { text: 'Run `git push --force origin pro-coder-2-preview` to make the branch appear.', feedback: 'That could overwrite remote work. First inspect and fetch; pushing is not needed to discover an existing remote branch.' },
        ],
      },
      {
        title: 'Create a tracking branch safely',
        question: 'The remote is `origin`, but its branch is absent from `git branch -r`. What is the next safe sequence?',
        hint: 'Fetch updates remote-tracking references; then create a local branch that tracks the verified remote branch.',
        options: [
          { text: 'Run `git fetch origin`, confirm the remote-tracking name, then use `git switch --track origin/pro-coder-2-preview`.', correct: true, feedback: 'Correct. Fetch updates local references; the tracking switch creates a local branch without publishing anything.' },
          { text: 'Run `git init` inside the existing project, then retry the switch.', feedback: 'Reinitializing an existing repository does not fetch the missing branch and can confuse repository setup.' },
          { text: 'Run `git pull origin pro-coder-2-preview` while staying on the current branch.', feedback: 'A pull integrates remote commits into the current branch; it is not the appropriate way to create a tracking branch.' },
        ],
      },
    ],
    summary: 'Fetch first to update remote-tracking references, verify the exact branch name, and then create a local tracking branch.',
  },
  {
    id: 'missing-dependencies',
    title: 'Vite cannot start: dependencies are missing',
    category: 'Node.js and npm',
    symptom: 'The project has a `dev` script, but starting it reports that Vite or another package cannot be found.',
    facts: [
      'The development command did not start successfully.',
      'The message indicates a dependency or package-resolution problem.',
    ],
    possibleCauses: [
      'Dependencies have not been installed in this checkout.',
      'The command was run from a directory without the intended package manifest.',
      'The dependency is missing from the manifest or lockfile.',
    ],
    checkpoints: [
      {
        title: 'Verify the project context',
        question: 'What should you inspect before installing packages?',
        hint: 'Confirm the working directory and the package manifest that defines the script.',
        options: [
          { text: 'Check the current directory, `package.json`, and lockfile to confirm this is the intended project root.', correct: true, feedback: 'Correct. The same command can behave differently from a parent folder or a different checkout.' },
          { text: 'Install the latest Vite globally so every project can use it.', feedback: 'A global installation can mask project dependency problems and may not match the project version.' },
          { text: 'Delete the lockfile because it is preventing the server from starting.', feedback: 'The lockfile is needed for reproducible installs; deleting it is not a diagnosis.' },
        ],
      },
      {
        title: 'Restore the declared dependencies',
        question: 'You confirmed the correct project root and a valid lockfile. What is the usual reproducible install?',
        hint: 'Use the package manager and lockfile already selected by the repository.',
        options: [
          { text: 'Run `npm ci` from the directory containing the matching `package-lock.json`, then retry the project dev script.', correct: true, feedback: 'Correct. `npm ci` installs the locked dependency tree and reports manifest/lockfile inconsistencies rather than silently updating the lock.' },
          { text: 'Run `npm update` and accept any new package versions.', feedback: '`npm update` changes dependency resolution and may alter the lockfile; it is not the first repair for a missing local install.' },
          { text: 'Copy `node_modules` from an unrelated project.', feedback: 'Different projects can require different versions and platform-specific packages. Install from this project’s manifest and lockfile.' },
        ],
      },
    ],
    summary: 'Verify the project root and manifests first. Use the repository’s lockfile-driven install, then retry the documented development script.',
  },
  {
    id: 'npm-eperm',
    title: 'Windows npm ci fails with EPERM',
    category: 'Node.js and npm',
    symptom: '`npm ci` on Windows reports `EPERM` while renaming or removing a file under `node_modules`.',
    facts: [
      'The install encountered a Windows permission or file-operation error.',
      'The error names a path involved in the failed operation.',
    ],
    possibleCauses: [
      'A running Node/Vite process or editor extension has a file open.',
      'Antivirus or indexing software is temporarily holding a file.',
      'The current account lacks permission to the project directory.',
    ],
    checkpoints: [
      {
        title: 'Investigate the file lock',
        question: 'What is the best first response to an `EPERM` file-operation error?',
        hint: 'Inspect the named path and close only processes that are actually using this checkout.',
        options: [
          { text: 'Read the full error path, stop the project server gracefully if it is running, and close tools using that project before retrying.', correct: true, feedback: 'Correct. A process holding files is a common possibility, not a confirmed cause; inspect and close relevant processes first.' },
          { text: 'Run every terminal as Administrator and disable Windows security tools.', feedback: 'Elevated permissions and disabling protections are broad changes. They do not establish the cause and should not be the default.' },
          { text: 'Force-delete the entire user profile’s npm cache and project folders.', feedback: 'That is destructive and far broader than the named failing path. Preserve project data and diagnose the lock first.' },
        ],
      },
      {
        title: 'Retry without destructive cleanup',
        question: 'The Vite process using this checkout was stopped, and the error did not recur while inspecting permissions. What is a reasonable next step?',
        hint: 'Retry the deterministic install once; only investigate permissions or security software further if the error persists.',
        options: [
          { text: 'Retry `npm ci` from the project root and record the full error if it persists.', correct: true, feedback: 'Correct. A retry after releasing the known process is bounded and keeps the lockfile authoritative.' },
          { text: 'Remove `package-lock.json` and run an unrestricted install.', feedback: 'Changing the lockfile can create unrelated dependency changes and does not resolve a file lock.' },
          { text: 'Delete every folder named `node_modules` on the computer.', feedback: 'Global deletion is unnecessary and risks unrelated projects. Keep any cleanup limited to a verified project path and follow repository guidance.' },
        ],
      },
    ],
    summary: 'Treat EPERM as evidence of a failed file operation, not proof of one cause. Check the named path, release verified locks, then retry and escalate only with new evidence.',
  },
  {
    id: 'eaddrinuse',
    title: 'Development server reports EADDRINUSE',
    category: 'Local development',
    symptom: 'The server reports `EADDRINUSE` for port 5173 and exits or offers another port.',
    facts: [
      'The requested address and port could not be bound.',
      'Another listener or a system-level binding conflict may exist.',
    ],
    possibleCauses: [
      'A previous development server is still listening on that port.',
      'Another application uses the same port.',
      'A separate address-family or configuration issue prevents binding.',
    ],
    checkpoints: [
      {
        title: 'Identify the listener',
        question: 'What should you do before stopping any process?',
        hint: 'Inspect the exact port and identify the owning process using a platform-appropriate read-only tool.',
        options: [
          { text: 'Check the listener for port 5173 (for example, `Get-NetTCPConnection`/`netstat -ano` on Windows or `lsof` on macOS/Linux), then identify its process.', correct: true, feedback: 'Correct. The error confirms a bind conflict, but not which application owns the port.' },
          { text: 'Terminate the first process shown in Task Manager.', feedback: 'The first process may be unrelated. Confirm the listener’s PID and application before taking action.' },
          { text: 'Delete the project’s source files so Vite releases the port.', feedback: 'Deleting project files cannot reliably release a listener and would destroy work.' },
        ],
      },
      {
        title: 'Choose a controlled recovery',
        question: 'You identify a stale Vite server from this same project. What is a safe response?',
        hint: 'Stop only the verified project process gracefully, or use a different port if it must remain running.',
        options: [
          { text: 'Stop that verified server with its normal terminal control, then retry; alternatively start this instance on a confirmed free port.', correct: true, feedback: 'Correct. This addresses the identified cause without terminating unrelated processes.' },
          { text: 'Kill every Node.js process on the computer.', feedback: 'Other projects or tools may need Node.js. Do not stop processes that are not tied to this port and checkout.' },
          { text: 'Use force-kill immediately without checking which process owns the port.', feedback: 'Force termination can lose work. Prefer a graceful stop after confirming the process.' },
        ],
      },
    ],
    summary: 'EADDRINUSE confirms a bind failure, not the owner. Identify the listener first, then stop only the verified process or choose another port.',
  },
  {
    id: 'vite-existing-process',
    title: 'Vite reports an existing development process',
    category: 'Local development',
    symptom: 'Vite warns that a development process or lock for this project may already be active.',
    facts: [
      'Vite detected a condition it associates with another development process.',
      'The warning alone does not prove that the process is stale.',
    ],
    possibleCauses: [
      'A Vite process from this project is still running in another terminal.',
      'A previous process ended unexpectedly and left stale coordination data.',
      'The message refers to another checkout or a different configured port.',
    ],
    checkpoints: [
      {
        title: 'Confirm whether the process is alive',
        question: 'What should you verify before touching a Vite lock or stopping a process?',
        hint: 'Check the reported project/port and whether the referenced process is still running.',
        options: [
          { text: 'Inspect the warning details, existing terminal sessions, port listener, and process identity before deciding whether it is stale.', correct: true, feedback: 'Correct. The process may be serving another tab or checkout, so verify its identity and status first.' },
          { text: 'Delete every Vite lock file in the project immediately.', feedback: 'A live process may rely on that coordination data. Confirm the process has ended before considering stale-lock cleanup.' },
          { text: 'Assume any warning means the current server is safe to ignore.', feedback: 'A duplicate server can confuse ports and test results. Confirm which instance is serving the project.' },
        ],
      },
      {
        title: 'Handle a verified stale lock',
        question: 'The referenced process is confirmed stopped, and the warning identifies a stale project-local lock. What is a careful next action?',
        hint: 'Follow Vite/repository guidance and limit any cleanup to the specifically identified stale lock.',
        options: [
          { text: 'Follow the project’s Vite guidance to remove only that verified stale lock, then restart and verify the serving URL.', correct: true, feedback: 'Correct. Cleanup is narrowly scoped and occurs only after confirming the process is not running.' },
          { text: 'Delete all hidden files in the home directory and reboot.', feedback: 'This is unnecessary and destructive; cleanup should be limited to the exact stale project-local artifact.' },
          { text: 'Start a second server on an arbitrary port without checking the first one.', feedback: 'Multiple servers can make it unclear which build is being tested. Verify and record the active URL.' },
        ],
      },
    ],
    summary: 'An existing-process warning is not proof of a stale lock. Identify the project, port, and process first; clean up only a confirmed stale artifact.',
  },
  {
    id: 'unresolved-conflicts',
    title: 'Git reports unresolved merge conflicts',
    category: 'Merge conflicts',
    symptom: 'A merge stops and Git says that files need to be resolved before the merge can finish.',
    facts: [
      'The merge is incomplete.',
      'Git has identified one or more unmerged paths.',
    ],
    possibleCauses: [
      'Both branches changed overlapping lines.',
      'One branch deleted or renamed a path changed on the other.',
      'A previous resolution was edited but not staged.',
    ],
    checkpoints: [
      {
        title: 'Inspect every unmerged path',
        question: 'What should you do before editing a conflict?',
        hint: 'Use Git’s status output to enumerate the paths and inspect both sides of each conflict.',
        options: [
          { text: 'Run `git status` and inspect each unmerged file to understand the current branch, incoming changes, and intended result.', correct: true, feedback: 'Correct. Status shows all unresolved paths; reviewing both versions prevents accidental loss.' },
          { text: 'Run `git add .` immediately so Git stops reporting conflicts.', feedback: 'Staging does not resolve conflict content and may include unrelated files.' },
          { text: 'Run `git reset --hard` to remove the conflict state.', feedback: 'That can discard local work and is not the default conflict-resolution method.' },
        ],
      },
      {
        title: 'Complete the resolution',
        question: 'You have edited the conflicted files and reviewed the intended combined result. What completes the merge safely?',
        hint: 'Check for remaining markers, stage only resolved paths, then create the merge commit after verification.',
        options: [
          { text: 'Check all conflicts and markers, run relevant tests, stage the resolved paths, inspect the staged diff, then commit the merge.', correct: true, feedback: 'Correct. Git records a merge only after all conflicts are resolved and staged; tests and diff review validate the result.' },
          { text: 'Commit without staging; Git will infer the resolution from the editor.', feedback: 'Git does not infer a resolved file; resolved paths must be staged.' },
          { text: 'Force-push the current branch to erase the other branch’s changes.', feedback: 'A force-push does not resolve the local merge and can overwrite remote history.' },
        ],
      },
    ],
    summary: 'Use status to find every unmerged path, understand both sides, resolve and test the files, stage only those resolutions, and commit the merge.',
  },
  {
    id: 'conflict-markers',
    title: 'Conflict markers remain in CSS or JavaScript',
    category: 'Merge conflicts',
    symptom: 'A conflict resolution was staged, but a search or build reveals `<<<<<<<`, `=======`, or `>>>>>>>` in a source file.',
    facts: [
      'At least one conflict marker is present in the reported source.',
      'A staged file can still contain invalid or unintended conflict text.',
    ],
    possibleCauses: [
      'The conflict block was not fully edited.',
      'A marker-like string is intentional test or documentation content.',
      'Other conflicted files have not yet been checked.',
    ],
    checkpoints: [
      {
        title: 'Inspect the matching lines',
        question: 'What is the right first step after finding a marker?',
        hint: 'Open the matching file and surrounding lines; do not remove strings blindly.',
        options: [
          { text: 'Inspect the exact matches and surrounding code, then determine whether each marker belongs to an unresolved conflict or intentional fixture.', correct: true, feedback: 'Correct. Search results need context; intentional marker examples in tests or docs should not be removed blindly.' },
          { text: 'Replace every line containing `<` with an empty line.', feedback: 'This could corrupt JSX, comparisons, CSS, or legitimate test fixtures.' },
          { text: 'Ignore it because the file was already staged.', feedback: 'Staging does not validate content; conflict markers can break code or change its behavior.' },
        ],
      },
      {
        title: 'Verify the repaired files',
        question: 'The match is confirmed to be an unresolved source conflict. What next?',
        hint: 'Choose the intended code, remove the full conflict block, search again, and run checks.',
        options: [
          { text: 'Edit the file to the intended complete code, search the affected files again, run focused tests/build, and inspect the staged diff before committing.', correct: true, feedback: 'Correct. This verifies both syntax and intended behavior before the merge is recorded.' },
          { text: 'Delete the entire CSS or JavaScript file and commit the deletion.', feedback: 'Deleting the whole file is not a safe substitute for resolving the conflicting lines.' },
          { text: 'Run `git push --force` so the marker is hidden from the remote.', feedback: 'Publishing does not repair the code and force-push risks remote history.' },
        ],
      },
    ],
    summary: 'Inspect marker matches in context, resolve actual conflict blocks, search again, run focused checks, and review the exact staged result.',
  },
  {
    id: 'branch-ahead',
    title: 'Local branch is ahead of its remote',
    category: 'Branches and remotes',
    symptom: '`git status` reports that the local branch is ahead of its upstream by one or more commits.',
    facts: [
      'The local branch has commits not present in the locally known upstream reference.',
      'The message does not establish whether the remote has changed since the last fetch.',
    ],
    possibleCauses: [
      'The commits are ready and have not yet been pushed.',
      'The local remote-tracking reference is stale.',
      'The configured upstream is not the intended publication target.',
    ],
    checkpoints: [
      {
        title: 'Verify what is ahead',
        question: 'What should you inspect before publishing?',
        hint: 'Confirm the current branch, upstream, commits, working tree, and latest remote-tracking state.',
        options: [
          { text: 'Check `git status`, `git branch -vv`, inspect `git log` against the upstream, and fetch the intended remote if needed.', correct: true, feedback: 'Correct. This confirms which commits are ahead and whether the upstream reference is current and intended.' },
          { text: 'Push to whichever remote is listed first without reviewing the commits.', feedback: 'The first remote may not be the intended target, and unreviewed commits can include unrelated work.' },
          { text: 'Delete the local commits because “ahead” means they are broken.', feedback: 'Ahead only describes commit relationships; it is not an error by itself.' },
        ],
      },
      {
        title: 'Publish only when ready',
        question: 'The branch, upstream, commits, tests, and review all check out, and the remote has no conflicting update. What is the normal publish action?',
        hint: 'Use the configured upstream and a regular push; do not force-update history.',
        options: [
          { text: 'Run a normal `git push` to the verified upstream and confirm the resulting remote commit.', correct: true, feedback: 'Correct. A regular push preserves the fast-forward safety check and lets you verify what was published.' },
          { text: 'Use `git push --force` to make the ahead count disappear.', feedback: 'A normal fast-forward push is sufficient; force-push can overwrite remote commits.' },
          { text: 'Merge the branch into production immediately, even if it is a preview branch.', feedback: 'Branch purpose and release approval must be respected; an ahead count is not production approval.' },
        ],
      },
    ],
    summary: '“Ahead” is a relationship, not an error. Verify the branch, upstream, commit contents, tests, and remote freshness before a regular push.',
  },
  {
    id: 'large-history',
    title: 'Push rejected because large assets exist in history',
    category: 'Repository size',
    symptom: 'A host rejects a push because a large game asset is present in one or more commits.',
    facts: [
      'The server rejected the attempted push and named or reported a large object.',
      'Deleting the asset in a later commit does not remove earlier copies from Git history.',
    ],
    possibleCauses: [
      'The asset was committed and remains reachable in branch history.',
      'The host has a per-file size limit or repository policy.',
      'A generated asset was committed along with source files.',
    ],
    checkpoints: [
      {
        title: 'Locate the object in history',
        question: 'What should you establish before choosing a repair?',
        hint: 'Identify the object, its size, the commits that contain it, and whether others already use those commits.',
        options: [
          { text: 'Inspect the rejected path and repository history, check the host’s limits, and determine whether the commit has been shared.', correct: true, feedback: 'Correct. The right remediation depends on history reachability, host limits, and whether collaborators rely on the commits.' },
          { text: 'Assume deleting the current file removes it from every previous commit.', feedback: 'A later deletion is a new commit; the earlier object remains in reachable history.' },
          { text: 'Immediately rewrite all history and force-push the result.', feedback: 'History rewrites affect collaborators and remote state. First identify scope, preserve a backup, and coordinate approval.' },
        ],
      },
      {
        title: 'Choose a coordinated remediation',
        question: 'The asset is needed by the game, and the offending history is already shared. What is a responsible next plan?',
        hint: 'Preserve a backup, coordinate with collaborators, and consider a supported large-file workflow such as Git LFS.',
        options: [
          { text: 'Discuss the host’s supported storage options (such as Git LFS), preserve a backup, and coordinate any history rewrite before changing shared commits.', correct: true, feedback: 'Correct. Large-file storage or a planned rewrite may be appropriate, but shared history changes need coordination and recovery planning.' },
          { text: 'Rename the asset and retry the same push; Git will treat it as a new small file.', feedback: 'Renaming does not reduce the object’s content size or remove its prior history.' },
          { text: 'Delete the remote repository and recreate it without telling collaborators.', feedback: 'This destroys shared state and is not a troubleshooting step.' },
        ],
      },
    ],
    summary: 'Large-object rejections often concern reachable history, not just the current folder. Identify the object and sharing state, preserve a backup, and coordinate storage or history changes.',
  },
  {
    id: 'wrong-deploy-branch',
    title: 'Hosting builds the wrong branch',
    category: 'Preview and release',
    symptom: 'A hosting platform’s latest build does not match the feature branch you expected it to build.',
    facts: [
      'The deployed output does not match the expected branch result.',
      'The platform’s configured branch and the deployed commit have not yet been verified.',
    ],
    possibleCauses: [
      'The production or preview branch setting points to a different branch.',
      'The deployment is for an older commit or a different repository.',
      'A build cache or build configuration produces unexpected output.',
    ],
    checkpoints: [
      {
        title: 'Trace the deployed source',
        question: 'What is the best first verification?',
        hint: 'Compare repository, branch, commit SHA, deployment type, and build log.',
        options: [
          { text: 'Inspect the deployment record and build log to verify repository, branch, commit SHA, and whether it is a preview or production deployment.', correct: true, feedback: 'Correct. The deployed commit identifies what was built; the branch setting alone may not explain an older or different build.' },
          { text: 'Change the production branch setting immediately to the feature branch.', feedback: 'Changing production configuration without verifying the deployment or approval can publish unfinished work.' },
          { text: 'Assume the newest timestamp means the correct branch was deployed.', feedback: 'A recent build can still come from the wrong repository, branch, or commit.' },
        ],
      },
      {
        title: 'Correct configuration safely',
        question: 'The log confirms that a preview build is configured for the wrong preview branch, while production is correct. What next?',
        hint: 'Confirm branch intent with the project owner, adjust only the preview setting, and verify a new preview build.',
        options: [
          { text: 'Confirm the intended preview branch, update only that preview configuration, then verify the next build’s branch and commit.', correct: true, feedback: 'Correct. The correction stays within preview and is verified against the resulting deployment metadata.' },
          { text: 'Change both preview and production branches to the feature branch.', feedback: 'Production must remain separate until explicitly approved; the evidence concerns only preview configuration.' },
          { text: 'Delete the deployment history to force a new build.', feedback: 'Removing history does not fix a branch setting or identify the intended source.' },
        ],
      },
    ],
    summary: 'Trace a deployment to its repository, branch, and commit before changing settings. Keep production configuration separate from preview corrections.',
  },
  {
    id: 'dirty-switch',
    title: 'Uncommitted changes block branch switching',
    category: 'Branches and worktree',
    symptom: 'Git refuses to switch branches because local changes could be overwritten.',
    facts: [
      'The working tree has changes that overlap with the target branch.',
      'Git refused the switch instead of overwriting those changes.',
    ],
    possibleCauses: [
      'Tracked edits are uncommitted.',
      'Untracked files conflict with files on the target branch.',
      'Some work is staged and some is not.',
    ],
    checkpoints: [
      {
        title: 'Inventory local work',
        question: 'What should you inspect before deciding how to preserve the changes?',
        hint: 'Check status and review both staged and unstaged diffs; look for untracked files too.',
        options: [
          { text: 'Run `git status` and inspect the staged, unstaged, and untracked changes that matter to the switch.', correct: true, feedback: 'Correct. The status and diffs show what must be preserved; untracked files are easy to overlook.' },
          { text: 'Run `git clean -fd` to remove every untracked file.', feedback: '`git clean` deletes untracked files and can destroy work. Do not use it as a default branch-switch fix.' },
          { text: 'Force the switch and hope Git keeps all edits.', feedback: 'Forcing a switch may overwrite changes. Preserve and inspect the work first.' },
        ],
      },
      {
        title: 'Preserve changes deliberately',
        question: 'The edits are unfinished and should remain separate from the target branch. Which approach is appropriate?',
        hint: 'Use a clearly named commit on the right branch or a stash that includes untracked files when needed.',
        options: [
          { text: 'Commit the work on its intended branch, or stash it (including untracked files if needed), verify the saved state, then switch.', correct: true, feedback: 'Correct. Both approaches preserve work; choose based on whether it is ready for a commit and whether untracked files must be included.' },
          { text: 'Delete the edits because Git refused the switch.', feedback: 'The refusal protects local work; it is not a reason to discard it.' },
          { text: 'Stage all files and force-switch without reviewing them.', feedback: 'Staging alone is not a backup, and force-switching can still overwrite or mix unrelated work.' },
        ],
      },
    ],
    summary: 'Git’s refusal is a safety signal. Inspect all work, then commit or stash it deliberately before switching.',
  },
  {
    id: 'agent-publish-status',
    title: 'AI agent says “tests passed” but changes are unpublished',
    category: 'AI-assisted development',
    symptom: 'An AI coding agent reports successful tests, but you do not know whether it committed or pushed its changes.',
    facts: [
      'The agent reported a test result.',
      'Commit and push status have not been independently confirmed.',
    ],
    possibleCauses: [
      'Changes are still uncommitted in the worktree.',
      'A local commit exists but was not pushed.',
      'The agent worked on a different branch or worktree.',
    ],
    checkpoints: [
      {
        title: 'Verify the agent’s result',
        question: 'What should you check before telling anyone the changes are published?',
        hint: 'Tests, local commits, and remote publication are separate facts.',
        options: [
          { text: 'Inspect the repository and worktree, current branch, `git status`, recent commits, and upstream before deciding what happened.', correct: true, feedback: 'Correct. These checks distinguish modified files, local commits, branch identity, and remote tracking.' },
          { text: 'Trust the success message as proof that the changes were pushed.', feedback: 'A passing test report does not imply a commit or push; those actions require separate evidence.' },
          { text: 'Push every current change immediately without reviewing what the agent touched.', feedback: 'Unreviewed AI changes may include unrelated files or target the wrong branch. Inspect first.' },
        ],
      },
      {
        title: 'Publish with human review',
        question: 'The intended changes are uncommitted on the correct feature branch. What is a responsible next step?',
        hint: 'Review the complete diff, rerun relevant checks, then commit and push only if the owner’s workflow permits.',
        options: [
          { text: 'Review the full diff and test evidence, confirm the branch and remote, then commit and push only the approved changes.', correct: true, feedback: 'Correct. This separates verified tests from the human review and explicit publication steps.' },
          { text: 'Commit and push blindly because the agent reported success.', feedback: 'A successful test does not establish scope, branch, or publication approval.' },
          { text: 'Delete the branch because no push is shown yet.', feedback: 'A missing push is not evidence that the branch or work should be deleted.' },
        ],
      },
    ],
    summary: 'A test result, a local commit, and a remote push are distinct. Verify each from repository state and review the AI-generated diff before publishing.',
  },
]
