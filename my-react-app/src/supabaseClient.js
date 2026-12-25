// The app's single Supabase client. Import it from here everywhere.
//
// Needs, in .env (or Netlify's environment settings):
//   VITE_SUPABASE_URL=https://<project>.supabase.co
//   VITE_SUPABASE_ANON_KEY=<anon public key>
//
// Games are open to everyone, so a missing config must never break the arcade:
// the client is still created (against a placeholder), sign-in is hidden,
// and XP simply stays on the device.
const env = import.meta.env ?? {} // undefined under `node --test`
const supabaseUrl = env.VITE_SUPABASE_URL
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isSupabaseConfigured) {
  console.warn(
    '[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set. '
    + 'Games still work; sign-in and cloud XP are turned off.',
  )
}

// set only for test builds that share a project (scripts/supabase-env.js); otherwise the default schema
const schema = import.meta.env?.VITE_SUPABASE_SCHEMA
const dbOptions = schema ? { db: { schema } } : {}

const authOptions = {
  persistSession: true, // keep players signed in across visits
  autoRefreshToken: true,
  detectSessionInUrl: true, // finishes Google sign-in and email links on /auth/callback
}

// ---------------------------------------------------------------------------------------------
// Lazy client. The Supabase library is ~215 kB (58 kB gzipped), so it is not part of the first
// load: `supabase` below is a thin stand-in that imports the real library the first time a call
// actually needs the network. Everything the app does with it keeps working unchanged:
//   - `supabase.from(...)...` / `supabase.rpc(...)` chains are recorded and sent when awaited,
//     exactly like the real query builders (which also send nothing until awaited);
//   - `supabase.auth.<method>()` loads the library and runs at once;
//   - `supabase.auth.onAuthStateChange(cb)` returns its subscription straight away and attaches
//     to the real client when it loads;
//   - `supabase.auth.getSession()` answers "signed out" without loading anything when this
//     browser holds no saved session and the URL carries no sign-in result.
// ---------------------------------------------------------------------------------------------
let realClient = null
let clientPromise = null
const pendingSubscriptions = []

function attachSubscription(handle) {
  if (!handle.active || handle.real) return
  handle.real = realClient.auth.onAuthStateChange(handle.callback).data.subscription
}

function loadClient() {
  clientPromise ??= import('@supabase/supabase-js')
    .catch(() => new Promise((resolve) => setTimeout(resolve, 800)).then(() => import('@supabase/supabase-js')))
    .then(({ createClient }) => {
      realClient = createClient(
        supabaseUrl || 'http://localhost:54321',
        supabaseAnonKey || 'public-anon-key-missing',
        { auth: authOptions, ...dbOptions },
      )
      pendingSubscriptions.splice(0).forEach(attachSubscription)
      return realClient
    })
    .catch((error) => {
      clientPromise = null // a dropped connection must not break sign-in for the rest of the visit
      throw error
    })
  return clientPromise
}

/** True once the real Supabase library has been downloaded (used by tests and diagnostics). */
export function isSupabaseClientLoaded() {
  return realClient !== null
}

function hasSavedSession() {
  try {
    const storage = globalThis.localStorage
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i)
      if (key && key.startsWith('sb-') && key.includes('-auth-token')) return true
    }
    return false
  } catch {
    return true // storage unreadable: ask the real client rather than guess "signed out"
  }
}

function signInResultInUrl() {
  const { pathname = '', search = '', hash = '' } = globalThis.location ?? {}
  return pathname.startsWith('/auth/callback')
    || /[?&](code|error_description|access_token)=/.test(search)
    || /(access_token|error_description)=|type=recovery/.test(hash)
}

// If the library cannot be downloaded (offline, or a new deploy replaced the old file), calls answer the way
// supabase-js answers a failed request, `{ data: null, error }`, so no caller has to handle a rejection.
const loadFailure = () => ({ data: null, error: { name: 'SupabaseLoadError', message: 'Could not reach the sign-in service. Check your connection and try again.', status: 0 } })

const signedOut = () => Promise.resolve({ data: { session: null }, error: null })

const authMethods = {
  onAuthStateChange(callback) {
    const handle = { callback, active: true, real: null }
    const subscription = {
      id: Symbol('supabase-auth-subscription'),
      callback,
      unsubscribe() {
        handle.active = false
        handle.real?.unsubscribe()
      },
    }
    if (realClient) attachSubscription(handle)
    else pendingSubscriptions.push(handle)
    return { data: { subscription } }
  },
  getSession() {
    if (realClient || clientPromise || hasSavedSession() || signInResultInUrl()) {
      return loadClient().then((client) => client.auth.getSession(), loadFailure)
    }
    return signedOut()
  },
}

const auth = new Proxy(authMethods, {
  get(target, name) {
    if (typeof name === 'symbol') return undefined
    if (Object.hasOwn(target, name)) return target[name]
    return (...args) => loadClient().then((client) => client.auth[name](...args), loadFailure)
  },
})

/** Records `.a.b(...).c(...)` and replays it on the real client when the chain is awaited. */
function deferred(steps) {
  const run = () => loadClient().then((client) => {
    let owner = null
    let value = client
    for (const step of steps) {
      if ('get' in step) { owner = value; value = value[step.get] } else { value = value.apply(owner, step.call) }
    }
    return value // a query builder: returning it from then() sends the request
  }, loadFailure)
  return new Proxy(function deferredCall() {}, {
    get(_target, name) {
      if (name === 'then') return (onFulfilled, onRejected) => run().then(onFulfilled, onRejected)
      if (name === 'catch') return (onRejected) => run().catch(onRejected)
      if (name === 'finally') return (onFinally) => run().finally(onFinally)
      if (typeof name === 'symbol') return undefined
      return deferred([...steps, { get: name }])
    },
    apply(_target, _this, args) {
      return deferred([...steps, { call: args }])
    },
  })
}

export const supabase = new Proxy({}, {
  get(_target, name) {
    if (name === 'auth') return auth
    if (name === 'then' || typeof name === 'symbol') return undefined // `await supabase` must not hang
    return deferred([{ get: name }])
  },
})

/**
 * A separate client that keeps its sign-in in memory only (used by /admin): leaving or reloading the page
 * ends it, and it never touches the player's session or progress.
 */
export async function createIsolatedClient() {
  const { createClient } = await import('@supabase/supabase-js')
  return createClient(supabaseUrl, supabaseAnonKey, {
    ...dbOptions,
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'bulbuli-admin' },
  })
}

/** Where Supabase sends players back after Google sign-in or an email link. */
export function authCallbackUrl() {
  return `${window.location.origin}/auth/callback`
}
