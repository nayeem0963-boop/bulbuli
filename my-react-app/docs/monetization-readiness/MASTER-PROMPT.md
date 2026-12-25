> Owner's brief, kept word for word. Where it says the admin password was exposed, see
> `SECURITY_INCIDENT_ASSESSMENT.md`: the review found no exposure in the current production build.

# Master prompt (owner's brief, received 2026-12-25, verbatim)

Resume from `PROGRESS.md`, which records state against this brief.

BULBULI — SECURITY, PRODUCT MATURITY AND MONETIZATION READINESS CONTINUATION
1. Mission and context
Continue the existing Bulbuli Monetization Readiness Programme using our established cloud-based Claude Code + GitHub + Netlify workflow.
Repository:
https://github.com/nayeem0963-boop/bulbuli
Reported current work branch:
`claude/quirky-hypatia-l9ztw5`
Preview integration branch:
`bulbuli-3-foundation`
Production branch:
`main`
Existing draft pull request:
PR #6
Reported Netlify preview:
https://deploy-preview-6--brilliant-liger-01aeac.netlify.app
Owner visual review:
PASS for commit `fc11621`.
This visual approval is NOT production approval.
Read the current programme handover, AGENTS.md, development workflow, implementation reports and actual repository before proceeding.
Reverify all branch references, commits, PR status and deployment information.
Preserve the completed accessibility, security, performance and SEO improvements.
The objective is to mature the existing application into a secure, trustworthy, educationally valuable and commercially sustainable product.
Do not create any new application, game, academy or unrelated learning module.
2. Execution rules
Work autonomously in the cloud.
Do not require the owner's local Windows computer.
Do not pause for routine technical decisions, code improvements, tests or ordinary implementation work.
Pause only for:

* Mandatory human visual acceptance.
* Production credential rotation or infrastructure changes requiring owner authorization.
* Database changes requiring authorization.
* Critical safety or data integrity blockers.
* Irreconcilable Git conflicts.
* Final production release approval.

Continue other safe workstreams when one workstream is blocked.
Do not merge PR #6 into main.
Do not push to main.
Do not modify production DNS, production hosting, production database policies or production data.
Do not activate payments, subscriptions, advertisements or paywalls.
Do not change XP award policy or existing free-access commitments.
Do not expose secrets in source code, reports, logs or screenshots.
3. Subagent orchestration
Use actual Claude Code subagents where supported.
Assign six specialists:
A — Security and Backend Engineer.
B — Cloud Infrastructure Engineer.
C — Privacy and Child Safety Specialist.
D — Educational and Product Quality Specialist.
E — Growth, SEO and Performance Specialist.
F — Independent QA and Adversarial Reviewer.
The lead Claude session is responsible for coordination, integration and publication.
Use parallel read-only investigations where practical.
Assign clear file ownership for implementation.
Do not allow simultaneous conflicting edits.
Independent QA must challenge the implementation agents' claims rather than repeat them.
If actual subagents are unavailable, execute these roles sequentially and disclose the limitation.
4. Phase S0 — Preserve and verify the baseline
Establish the exact current repository state.
Inspect:

* Current work branch.
* Preview integration branch.
* Production branch.
* Draft PR #6.
* Owner-approved commit fc11621.
* Branch divergence and merge history.
* Netlify deployment status.
* Existing programme documentation.
* Previously completed changes.

Verify that the visually approved commit remains recoverable.
Do not redo successful visual improvements without a documented reason.
Record the baseline test, lint and build results.
Identify whether the previous branch reconciliation was completed safely.
Do not assume that an open PR targeting main authorizes merging it.
5. Phase S1 — Credential exposure and incident containment
Treat the previously exposed VITE_ADMIN_PASSWORD as a potential security incident.
Do not defer investigation until the final release.
Determine:

* Where the password was originally used.
* Which builds may contain it.
* Whether historical public assets expose it.
* Whether the password remains valid.
* Which backend resources it could authorize.
* Whether stored feedback or other personal information could have been accessed.
* Whether access logs exist.
* Whether other secrets have been exposed.

Never print the password or include it in documentation.
Distinguish confirmed exposure, potential unauthorized access and confirmed compromise.
Do not claim a breach occurred without evidence.
Prepare an urgent owner action checklist for:

* Invalidating the exposed password.
* Rotating the appropriate server-side credential.
* Removing VITE_ADMIN_PASSWORD from applicable deployment environments.
* Verifying that old credentials no longer authorize access.
* Reviewing potentially exposed data.
* Assessing whether notification or other incident-response obligations require qualified advice.

Clarify whether the current production frontend would break after credential rotation and propose the safest containment sequence.
Do not independently change production credentials without authorization.
Review the replacement admin authentication mechanism.
Verify that authentication and authorization are enforced server-side.
Test invalid credentials, unauthorized access and brute-force protection in an isolated environment.
Produce `SECURITY_INCIDENT_ASSESSMENT.md`.
6. Phase S2 — Cloud infrastructure and staging isolation
Determine which hosting provider actually serves bulbuli.org.
Investigate:

* DNS records.
* HTTP response headers.
* Netlify deployment configuration.
* GitHub Pages deployment configuration.
* Production domain mappings.
* Build base directory.
* Build commands.
* Publish directory.
* Pull request previews.
* Branch deployments.
* Environment variable contexts.
* Security header behavior.
* SPA routing behavior.

Do not assume Netlify serves the production domain merely because its preview works.
Do not disable GitHub Pages or change DNS.
Prepare a documented recommendation for one authoritative production hosting arrangement.
Database environment separation
The handover reports that previews connect to the production Supabase project.
This is unacceptable for destructive or state-changing integration tests.
Investigate safe staging alternatives:

* Separate Supabase staging project.
* Supported database branching.
* Isolated local Supabase environment inside the cloud execution environment.
* Mocked integration tests where appropriate.

Prefer the simplest sustainable option compatible with the existing infrastructure.
Do not create paid infrastructure or incur new costs without approval.
Prepare environment-specific configuration that avoids hardcoded production connections.
Supabase publishable keys may be client-visible when appropriate; service-role keys, administrative credentials and database passwords must never be exposed to the client.
Ensure previews fail safely or disable state-changing features if isolated test configuration is missing.
Never silently fall back to production credentials for tests.
Use synthetic test data only.
Do not copy real children's data into staging.
Produce:

* CLOUD_INFRASTRUCTURE_AUDIT.md
* ENVIRONMENT_ISOLATION_PLAN.md
* NETLIFY_DEPLOYMENT_VERIFICATION.md

7. Phase S3 — Backend security hardening
Inspect the actual Supabase schema, migrations, RLS policies, RPC functions and frontend integration.
Validate the previously reported vulnerabilities rather than assuming all findings are current.
Investigate:

* Unlimited XP award requests.
* Direct score manipulation.
* Cross-account data access.
* Leaderboard identity exposure.
* Certificate eligibility.
* Duplicate certificate issuance.
* Certificate name privacy.
* Public certificate defaults.
* Anonymous feedback abuse.
* Anonymous game event abuse.
* Administrative access.
* Authentication and authorization boundaries.

Design fixes that enforce security on the server.
Frontend restrictions are not sufficient security controls.
For XP, evaluate authorized award mechanisms, replay protection, rate limits, idempotency and event validation.
Preserve existing legitimate XP rules and server caps.
If a security fix requires changing award amounts, eligibility or other business rules, document the decision for owner approval.
For certificates:

* Verify eligibility using trustworthy server-side information.
* Prevent duplicate or unauthorized issuance.
* Avoid email-derived public names.
* Recommend privacy-preserving defaults.
* Preserve legitimate existing certificates.

For public leaderboards:

* Minimize public identity information.
* Prevent unauthorized modification.
* Avoid exposing account identifiers unnecessarily.

For anonymous submissions:

* Validate inputs.
* Prevent abuse.
* Minimize stored personal information.
* Establish reasonable server-side limits.

Prepare proposed migrations and regression tests.
Execute them only in an authorized isolated test environment.
Do not apply migrations to production.
Prepare rollback and existing-data compatibility plans.
Produce:

* BACKEND_SECURITY_AUDIT.md
* DATABASE_HARDENING_PROPOSAL.md
* MIGRATION_TEST_REPORT.md
* DATABASE_ROLLBACK_PLAN.md

8. Phase S4 — Child privacy and account lifecycle
The product serves children. Treat privacy as a core architectural requirement.
Analytics
Audit Google Analytics and the existing first-party game_events system.
Recommended direction: remove Google Analytics from child-facing experiences.
Prepare and validate the removal in the preview implementation.
Check initial page loads, client-side navigation, authentication pages, certificate pages and external scripts.
Ensure no hidden analytics loader continues transmitting data.
Audit first-party analytics for:

* Personal identifiers.
* IP address handling.
* Persistent identifiers.
* Data retention.
* Public accessibility.
* Rate limits.
* Cross-account access.
* Unnecessary data collection.

Do not assume first-party tracking is automatically privacy compliant.
Prefer aggregate, minimal and non-identifying measurements.
Account registration
Preserve guest learning.
Audit the registration process and age-related requirements.
Design an appropriate parental authorization approach for applicable age groups and jurisdictions.
Do not represent a multiplication challenge as verified parental consent.
Do not introduce unnecessary identity collection.
Document decisions that require legal or owner approval.
Account and data deletion
Design and implement secure deletion flows in staging.
Investigate all associated records, including:

* Authentication account.
* Profile.
* XP and progress.
* Certificates.
* Feedback.
* Game events.
* Other associated records.

Require appropriate authentication and confirmation.
Prevent one user from deleting another user's data.
Never place service-role credentials in the frontend.
Document retention exceptions and deletion behavior.
Test only with synthetic accounts.
Policy information
Prepare accurate bilingual drafts for:

* Privacy policy.
* Terms of use.
* Contact information.
* Parent information.
* Data deletion instructions.

Integrate draft informational surfaces into the existing application where appropriate.
Do not invent the operator's legal identity, address, contact details, minimum age or countries served.
Mark missing owner inputs clearly.
Do not claim legal compliance or legal approval.
Produce `CHILD_PRIVACY_AND_ACCOUNT_LIFECYCLE_REPORT.md`.
9. Phase S5 — Complete the original educational product upgrade
The previous programme lacked the original master prompt.
Therefore, independently audit all existing learning applications rather than assuming the original educational upgrade is complete.
Inspect the actual current catalog, registry, routes and curriculum.
Review existing:

* Math activities.
* Coding activities.
* Typing activities.
* Creative Design activities.
* Discovery activities.
* Git and GitHub learning content.
* Claude Code learning content.
* Legacy games and studios.

Include only features actually present in the repository.
For each existing activity, assess:

* Educational objective.
* Accuracy.
* Difficulty progression.
* Instructions.
* Feedback.
* English and Bangla quality.
* Accessibility.
* Mobile usability.
* Completion behavior.
* Progress persistence.
* Performance.
* Existing defects.

Prioritize verified problems.
Improve existing questions, lessons, explanations and exercises where justified.
Do not create additional apps.
Do not undertake a broad redesign.
Preserve the approved visual baseline.
Improve existing navigation, learning continuity, onboarding and dashboard usefulness.
Do not change XP policies or introduce manipulative engagement features.
Produce:

* COMPLETE_ACTIVITY_INVENTORY.md
* EDUCATIONAL_QUALITY_AUDIT.md
* PRODUCT_IMPROVEMENT_REPORT.md

10. Phase S6 — Growth and monetization preparation
The immediate objective is monetization readiness, not monetization activation.
Keep existing free content free.
Audit the actual product's value to learners, parents and educators.
Evaluate potential future paid value within the existing application.
Consider:

* Enhanced learning insights.
* Parent-facing progress reports.
* Advanced practice capabilities.
* Institutional licensing.

These are proposals, not authorization to implement new applications or payment systems.
Do not sell XP, artificially earned achievements or unverified certificates.
Do not introduce advertising SDKs, payment processing, subscriptions or paywalls.
Improve existing:

* Search discoverability.
* Page titles and descriptions.
* Internal linking.
* Canonical URLs.
* Sharing metadata.
* Sitemap accuracy.
* Existing promotional content.
* First-visit experience.
* Learning continuity.
* Parent-facing value communication.

Audit actual analytics evidence where available.
Do not fabricate traffic, retention or conversion metrics.
Prepare a commercial validation plan with measurable hypotheses.
Verify future payment-provider feasibility for the actual operator and target market before recommending implementation.
Produce:

* COMMERCIAL_VALUE_PROPOSITION.md
* FREE_AND_PAID_BOUNDARY_PROPOSAL.md
* GROWTH_AND_RETENTION_PLAN.md
* MONETIZATION_VALIDATION_PLAN.md

11. Phase S7 — Independent QA and release gate
Assign the independent QA subagent to review the entire integrated programme.
QA must inspect source code, tests, implementation reports and hosted behavior.
Do not rely exclusively on implementation-agent reports.
Run the repository's actual validation commands, including:

* npm run lint
* npm test
* npm run build

Run affected feature-specific tests.
Verify:

* Guest access.
* Existing learning routes.
* English/Bangla switching.
* Mobile and desktop layouts.
* Keyboard accessibility.
* Screen-reader behavior where tooling permits.
* Account registration in staging.
* Signed-in dashboard in staging.
* XP integrity in staging.
* Certificate issuance and privacy in staging.
* Account deletion in staging.
* Unauthorized access rejection.
* Analytics removal.
* Production and preview isolation.
* Deployment headers.
* Error handling.
* Performance regressions.
* Existing free access.

Do not perform destructive or state-changing tests against production.
Record unavailable or skipped tests explicitly.
Compare before and after results.
Classify each domain as:

* VERIFIED PASS.
* CONDITIONAL PASS.
* FAIL.
* NOT VERIFIED.

Critical security, privacy or data integrity failures cannot be overridden by an aggregate readiness score.
12. Git and Netlify workflow
Follow AGENTS.md and the existing development workflow.
Use the existing authorized cloud work branch and preview integration branch.
Preserve PR #6 as a draft unless the owner authorizes another status.
Do not create unnecessary pull requests.
Before publishing:

* Recheck remote refs.
* Run required validation.
* Review the complete diff.
* Obtain independent QA.
* Update documentation.
* Commit validated work.
* Push only to authorized nonproduction branches.
* Verify the remote commit.
* Verify the actual Netlify preview deployment.

If the existing PR preview is the only confirmed deployment mechanism, use it safely.
Do not claim branch deployments work without evidence.
If repository instructions conflict with actual hosting or branch behavior, document the discrepancy and preserve the safest workflow.
Never force-push.
Never merge into main.
Never deploy production.
13. Human acceptance
Do not request another review of already accepted visuals unless changes materially affect them.
Continue autonomously through technical tasks.
For necessary human decisions, consolidate questions into a concise owner decision report.
Distinguish:

* Urgent security actions.
* Infrastructure authorizations.
* Legal and privacy inputs.
* Subjective visual decisions.
* Final production authorization.

When visual review is necessary, provide:

* Verified Netlify preview URL.
* Exact commit SHA.
* Routes to inspect.
* Expected behavior.
* Before/after evidence.
* Known limitations.
* Clear acceptance questions.

A preview PASS does not authorize production deployment.
14. Programme continuity
Maintain a durable handover document in the repository.
Include:

* Full mission.
* Current phase.
* Subagent assignments.
* Completed work.
* Remaining work.
* Blocked tasks.
* Decisions.
* Branch references.
* Commit SHAs.
* Deployment evidence.
* Validation results.
* Required approvals.

Preserve enough information for another Claude session to resume without needing the original conversation.
Do not lose the master prompt during context compaction.
15. Final deliverable
Produce a consolidated release readiness report distinguishing:
A. Technical release readiness.
B. Security and privacy readiness.
C. Educational product readiness.
D. Commercial readiness.
E. Proven market demand.
Do not treat these as interchangeable.
Provide evidence, unresolved blockers and recommendations for each.
Include a verified Netlify preview, final commit SHA, independent QA report, migration status, infrastructure status and owner acceptance checklist.
Stop before production integration.
16. Start now
Begin with S0 and the urgent security investigation in S1.
Run safe read-only investigations in parallel.
Do not repeat the previously completed visual improvement programme.
Do not stop after generating reports when safe implementation is authorized.
Prepare and implement validated nonproduction improvements.
Where production authorization is required, document the exact action and continue independent safe work.
Our objective is a secure, sustainable, commercially credible Bulbuli — not a larger collection of applications.
