import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assertOnlyListedNames, assertSafeConfig, CLIENT_ENV_PREFIXES, committedSupabaseUrl, resolveSupabaseEnv } from '../../scripts/supabase-env.js'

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

test('only named variables can reach the browser bundle', () => {
  for (const name of ['VITE_ADMIN_PASSWORD', 'VITE_STAGING_SUPABASE_ANON_KEY', 'VITE_ANYTHING']) {
    assert.ok(!CLIENT_ENV_PREFIXES.some((prefix) => name.startsWith(prefix)), name)
  }
  const config = readFileSync(new URL('../../vite.config.js', import.meta.url), 'utf8')
  assert.match(config, /envPrefix: CLIENT_ENV_PREFIXES/)
})

test('production is identified from the committed file, and look-alike addresses are refused', () => {
  assert.equal(committedSupabaseUrl('# x\r\nVITE_SUPABASE_URL="https://prod.example.co"\r\n'), PROD)
  const use = (url, production = PROD) => resolveSupabaseEnv({ VITE_STAGING_SUPABASE_URL: url, VITE_STAGING_SUPABASE_ANON_KEY: 'k' }, production).target
  assert.equal(use('https://prod.example.co.'), 'none')
  assert.equal(use('https://PROD.example.co:443/x'), 'none')
  assert.equal(use('https://staging.example.co'), 'staging')
  assert.equal(resolveSupabaseEnv({ VITE_STAGING_SUPABASE_URL: PROD, VITE_STAGING_SUPABASE_ANON_KEY: 'k' }, undefined).target, 'none')
})

test('look-alike names stop the build, and the opt-in cannot unlock a Netlify preview', () => {
  assert.throws(() => assertOnlyListedNames(['VITE_SUPABASE_ANON_KEY_OLD']))
  assert.doesNotThrow(() => assertOnlyListedNames([...CLIENT_ENV_PREFIXES]))
  assert.equal(resolveSupabaseEnv({ NETLIFY: 'true', CONTEXT: 'deploy-preview', ALLOW_PRODUCTION_SUPABASE: '1' }, PROD).target, 'none')
})

test('sharing the project needs the explicit staging schema, and production never gets one', () => {
  const same = { VITE_STAGING_SUPABASE_URL: PROD, VITE_STAGING_SUPABASE_ANON_KEY: 'k' }
  assert.equal(resolveSupabaseEnv(same, PROD).target, 'none')
  assert.equal(resolveSupabaseEnv({ ...same, VITE_STAGING_SCHEMA: 'public' }, PROD).target, 'none')
  assert.equal(resolveSupabaseEnv({ ...same, VITE_STAGING_SCHEMA: 'staging' }, PROD).schema, 'staging')
  assert.equal(resolveSupabaseEnv({ NETLIFY: 'true', CONTEXT: 'production', VITE_STAGING_SCHEMA: 'staging' }, PROD).schema, undefined)
})
