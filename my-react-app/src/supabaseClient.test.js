import test from 'node:test'
import assert from 'node:assert/strict'
import { isSupabaseClientLoaded, supabase } from './supabaseClient.js'

// The Supabase library (~215 kB) must stay out of the first load: a guest with no saved session who
// just lands on the site never needs it.
test('a guest with no saved session never loads the Supabase library just to check the session', async () => {
  const realStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const realLocation = Object.getOwnPropertyDescriptor(globalThis, 'location')
  Object.defineProperty(globalThis, 'localStorage', { value: { length: 1, key: () => 'bulbuli_muted' }, configurable: true })
  Object.defineProperty(globalThis, 'location', { value: { pathname: '/', search: '', hash: '' }, configurable: true })
  try {
    assert.equal(isSupabaseClientLoaded(), false)

    const { data: { session }, error } = await supabase.auth.getSession()
    assert.equal(session, null)
    assert.equal(error, null)

    // Subscribing returns a usable subscription straight away, and unsubscribing is safe.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {})
    assert.equal(typeof subscription.unsubscribe, 'function')
    subscription.unsubscribe()

    // Building a query sends nothing until it is awaited (like the real query builders).
    const query = supabase.from('profiles').select('total_score').eq('id', 'x')
    assert.equal(typeof query.then, 'function')
    assert.equal(isSupabaseClientLoaded(), false)
  } finally {
    for (const [name, descriptor] of [['localStorage', realStorage], ['location', realLocation]]) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor)
      else delete globalThis[name]
    }
  }
})

test('awaiting `supabase` itself does not hang (it is not a thenable)', async () => {
  assert.equal(await supabase, supabase)
})
