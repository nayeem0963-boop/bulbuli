// The only environment variables that may reach the browser. Vite bundles EVERY variable matching its
// prefix whether or not the code reads it, so the prefix list is the full names, never "VITE_".
export const CLIENT_ENV_PREFIXES = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY', 'VITE_ANALYTICS', 'VITE_ACCOUNT_DELETION', 'VITE_SUPABASE_SCHEMA']

/** Vite matches by prefix, so a look-alike such as VITE_SUPABASE_ANON_KEY_OLD would ship too: refuse it. */
export function assertOnlyListedNames(names) {
  const extra = names.filter((name) => !CLIENT_ENV_PREFIXES.includes(name))
  if (extra.length) throw new Error(`Refusing to build: ${extra.join(', ')} would be bundled into the website. Rename or remove it.`)
}

/** VITE_SUPABASE_URL exactly as written in the committed .env, ignoring the process environment. */
export function committedSupabaseUrl(envFileText) {
  return /^VITE_SUPABASE_URL=[ \t]*["']?([^"'\s#]+)/m.exec(envFileText)?.[1]
}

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
 * @returns {{ target: 'production'|'staging'|'none', override: Record<string,string>|null, schema?: 'staging' }}
 * VITE_STAGING_SCHEMA=staging is the one way a test build may use the production project: its tables then
 * come from the separate `staging` schema. Accounts (auth) are still the project's real ones.
 */
export function resolveSupabaseEnv(env, productionUrl) {
  // on Netlify only the production context counts: the manual opt-in is for builds made elsewhere
  const production = env.NETLIFY === 'true' ? env.CONTEXT === 'production' : env.ALLOW_PRODUCTION_SUPABASE === '1'
  if (production) return { target: 'production', override: null }

  // a trailing dot names the same server
  const host = (url) => { try { return new URL(url).hostname.replace(/\.+$/, '') } catch { return '' } }
  const url = env.VITE_STAGING_SUPABASE_URL ?? ''
  const key = env.VITE_STAGING_SUPABASE_ANON_KEY ?? ''
  // without a known production address nothing can be proven to differ from it
  const shared = env.VITE_STAGING_SCHEMA === 'staging'
  const usable = host(url) !== '' && key !== '' && host(productionUrl ?? '') !== '' && (shared || host(url) !== host(productionUrl))
  return {
    ...(usable && shared && { schema: 'staging' }),
    target: usable ? 'staging' : 'none',
    override: { VITE_SUPABASE_URL: usable ? url : '', VITE_SUPABASE_ANON_KEY: usable ? key : '' },
  }
}
