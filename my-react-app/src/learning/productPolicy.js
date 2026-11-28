import { assertPolicyResolved } from './xpRules.js'

/**
 * The XP policy the production live adapter runs with.
 *
 * The owner explicitly approved these values as the product policy for the World Explorer
 * production release (the values previously used by the test fixture):
 *   - each rewardable event key pays at most once ('never' re-pays)
 *   - gate and Quick Check keys are per band
 *   - no caps
 *   - tiers 3 / 7 / 5 incremental across bands
 *   - report XP and three stars on first filing only; completion on whichever filing completes it
 *
 * It deliberately has NO `fixture` flag, which is what the live adapter requires. The test
 * fixture (policyFixture.js) stays tagged and is still rejected by the live adapter.
 * PRODUCT_POLICY in xpRules.js is left untouched.
 */
export const APPROVED_PRODUCT_POLICY = assertPolicyResolved(Object.freeze({
  gate: Object.freeze({ replay: 'never', scope: 'per-band' }),
  quickCheck: Object.freeze({ replay: 'never', scope: 'per-band' }),
  station: Object.freeze({ replay: 'never' }),
  caps: 'none',
  tierStructure: 'incremental-3-7-5-across-bands',
  reportTiming: 'three-stars-first-filing-completion-any-filing',
}))
