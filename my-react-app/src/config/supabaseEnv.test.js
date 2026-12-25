import test from 'node:test'
import assert from 'node:assert/strict'
import { assertSafeConfig, resolveSupabaseEnv } from '../../scripts/supabase-env.js'

const PROD = 'https://prod.example.co'
const off = { VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' }

test('only Netlify production (or an explicit opt-in) keeps the production project', () => {
  assert.equal(resolveSupabaseEnv({ NETLIFY: 'true', CONTEXT: 'production' }, PROD).target, 'production')
  assert.equal(resolveSupabaseEnv({ ALLOW_PRODUCTION_SUPABASE: '1' }, PROD).target, 'production')
})

test('previews, branch deploys and local builds never fall back to production', () => {
  for (const env of [{}, { NETLIFY: 'true', CONTEXT: 'deploy-preview' }, { NETLIFY: 'true', CONTEXT: 'branch-deploy' }, { CONTEXT: 'production' },
    // inherited site-wide variables must not leak production into a preview
    { NETLIFY: 'true', CONTEXT: 'deploy-preview', VITE_SUPABASE_URL: PROD, VITE_SUPABASE_ANON_KEY: 'k' }]) {
    assert.deepEqual(resolveSupabaseEnv(env, PROD), { target: 'none', override: off })
  }
})

test('a separate staging project is used; one pointing at production is refused', () => {
  const staging = { VITE_STAGING_SUPABASE_URL: 'https://staging.example.co', VITE_STAGING_SUPABASE_ANON_KEY: 'k' }
  assert.equal(resolveSupabaseEnv(staging, PROD).target, 'staging')
  assert.equal(resolveSupabaseEnv({ ...staging, VITE_STAGING_SUPABASE_URL: `${PROD}/x` }, PROD).target, 'none')
})

test('secret keys and an unconfigured production build stop the build', () => {
  const jwt = (role) => `x.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.y`
  assert.throws(() => assertSafeConfig('staging', PROD, 'sb_secret_example'))
  assert.throws(() => assertSafeConfig('none', '', jwt('service_role')))
  assert.throws(() => assertSafeConfig('production', PROD, ''))
  assert.doesNotThrow(() => assertSafeConfig('production', PROD, jwt('anon')))
  assert.doesNotThrow(() => assertSafeConfig('none', '', ''))
})
