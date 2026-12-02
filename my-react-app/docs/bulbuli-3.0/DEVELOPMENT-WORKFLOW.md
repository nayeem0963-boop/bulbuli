# Bulbuli development workflow

`bulbuli-3-foundation` is the preview integration branch. The owner authorizes a commit and preview push for each successfully validated development task. Hosted visual acceptance follows publication. Production integration requires separate, explicit owner approval.

## Start

1. Inspect the current branch, commit, working tree and untracked files. Fetch the latest `origin/bulbuli-3-foundation`.
2. Verify that the workspace uses the intended foundation commit. Preserve previously completed work and all unrelated edits. Stop and report any unexpected divergence or changes that prevent a safe synchronization.
3. Capture the baseline measurements needed to compare the change.

## Validate and publish

1. Run the required automated tests, lint and production build. Perform relevant browser checks and record any limits. Measure performance impact against the baseline.
2. Review the complete diff, including new files, for scope, generated artifacts, credentials and whitespace. Update the implementation documentation with the results.
3. Commit the completed task with a clear message. Recheck the preview tip and integrate safely, preferring a fast-forward. Stop if the branch diverged or contains unexpected work.
4. Push `bulbuli-3-foundation` once per validated task where practical. Verify the remote commit and report the commit, validation, working-tree status and deployment status if available.
5. Stop for owner visual acceptance. Let the existing Netlify branch deployment run automatically.

Never force-push, discard unrelated changes, publish failed or incomplete work, expose credentials, or change database schemas or XP policies without authorization. Avoid redundant commits, pushes and manual Netlify deployments. Merge into production `main` only with explicit owner approval.
