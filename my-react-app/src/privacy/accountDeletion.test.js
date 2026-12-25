import test from 'node:test'
import assert from 'node:assert/strict'
import { clearLocalData, deleteAccount, isDeletionEnabled } from './accountDeletion.js'

function fakeStorage(entries) {
  const map = new Map(Object.entries(entries))
  return {
    get length() { return map.size },
    key: (index) => [...map.keys()][index],
    removeItem: (key) => map.delete(key),
    keys: () => [...map.keys()],
  }
}

function fakeClient(error = null) {
  const calls = []
  return {
    calls,
    rpc: async (...args) => { calls.push(['rpc', ...args]); return { error } },
    auth: { signOut: async (options) => { calls.push(['signOut', options]); return { error: null } } },
  }
}

const SAVED = {
  'sb-ref-auth-token': '1', 'bulbuli.xp-queue.v1': '1', 'bulbuli_muted': '1', 'bulbuli-roboforge-builds.u': '1',
  'neonVelocity.profile': '1', 'voxelcraft:save:v2': '1', 'wx-touch-mode': '1', 'someone-else': '1',
}

test('deletion is off unless the build turns it on', () => {
  assert.equal(isDeletionEnabled(undefined), false)
  assert.equal(isDeletionEnabled({}), false)
  assert.equal(isDeletionEnabled({ VITE_ACCOUNT_DELETION: 'true' }), false)
  assert.equal(isDeletionEnabled({ VITE_ACCOUNT_DELETION: 'on' }), true)
})

test('only this app’s keys are cleared', () => {
  const storage = fakeStorage(SAVED)
  clearLocalData(storage)
  assert.deepEqual(storage.keys(), ['someone-else'])
})

test('a wrong confirmation calls nothing', async () => {
  const client = fakeClient()
  const storage = fakeStorage(SAVED)
  await assert.rejects(deleteAccount({ client, storages: [storage], confirm: 'delete' }))
  assert.deepEqual(client.calls, [])
  assert.equal(storage.length, 8)
})

test('success calls the server function without a user id, signs out and clears the device', async () => {
  const client = fakeClient()
  const storage = fakeStorage(SAVED)
  await deleteAccount({ client, storages: [storage], confirm: 'DELETE' })
  assert.deepEqual(client.calls, [['rpc', 'delete_my_account', { confirm: 'DELETE' }], ['signOut', { scope: 'local' }]])
  assert.deepEqual(storage.keys(), ['someone-else'])
})

test('a server error keeps the session and local data', async () => {
  const client = fakeClient({ message: 'function not found' })
  const storage = fakeStorage(SAVED)
  await assert.rejects(deleteAccount({ client, storages: [storage], confirm: 'DELETE' }), /could not be deleted/)
  assert.equal(client.calls.length, 1)
  assert.equal(storage.length, 8)
})
