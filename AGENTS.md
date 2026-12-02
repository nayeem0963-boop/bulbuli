# Bulbuli repository instructions

Use `bulbuli-3-foundation` as the preview integration branch. At the start of each development task, fetch its latest remote tip, verify the implementation baseline, and preserve completed and uncommitted work.

For completed development tasks, run the required tests, lint and production build. Perform relevant browser checks, measure performance impact, review the complete diff, and update the implementation documentation. The owner authorizes committing successfully validated work and publishing it to the preview branch without a separate approval. Follow [the development workflow](my-react-app/docs/bulbuli-3.0/DEVELOPMENT-WORKFLOW.md).

Before publishing, recheck the remote preview branch. Fast-forward when possible. Stop on divergence or unexpected changes and report the discrepancy. Use one push per validated task where practical, verify the remote commit, and report results for owner visual acceptance.

Keep production `main` separate until the owner explicitly approves integration. Never force-push, discard unrelated work, publish failed or incomplete work, expose credentials, or change database schemas or XP policy without authorization. Let the configured Netlify branch deployment run automatically.
