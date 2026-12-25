// Decides which Supabase project a build may talk to. Only Netlify's production build may use the
// production project committed in .env. Previews, branch deploys, local builds and dev servers use
// the staging project if one is configured, and otherwise run with accounts switched off.

/** Stops a build that would ship an admin key to browsers, or a production site with no database. */
export function assertSafeConfig(target, url, key = '') {
  let role = ''
  try { role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role } catch { /* not a JWT */ }
  if (key.startsWith('sb_secret_') || role === 'service_role') {
    throw new Error('Refusing to build: the Supabase key is a secret/service-role key. Use the publishable key.')
  }
  if (target === 'production' && (!url || !key)) {
    throw new Error('Refusing to build production without VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }
}

/**
 * @param {Record<string, string|undefined>} env        process environment
 * @param {string|undefined} productionUrl               VITE_SUPABASE_URL from the committed .env
 * @returns {{ target: 'production'|'staging'|'none', override: Record<string,string>|null }}
 */
export function resolveSupabaseEnv(env, productionUrl) {
  const production = (env.NETLIFY === 'true' && env.CONTEXT === 'production') || env.ALLOW_PRODUCTION_SUPABASE === '1'
  if (production) return { target: 'production', override: null }

  const host = (url) => { try { return new URL(url).host } catch { return '' } }
  const url = env.VITE_STAGING_SUPABASE_URL ?? ''
  const key = env.VITE_STAGING_SUPABASE_ANON_KEY ?? ''
  const usable = host(url) !== '' && key !== '' && host(url) !== host(productionUrl ?? '')
  return {
    target: usable ? 'staging' : 'none',
    override: { VITE_SUPABASE_URL: usable ? url : '', VITE_SUPABASE_ANON_KEY: usable ? key : '' },
  }
}
