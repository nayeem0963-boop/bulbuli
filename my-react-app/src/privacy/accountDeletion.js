// Account deletion from the dashboard. The server function `delete_my_account` decides what is
// deleted, and only ever for the signed-in caller (auth.uid()); the app sends no user id.

export const CONFIRM_WORD = 'DELETE'

/** Off unless the build sets VITE_ACCOUNT_DELETION=on, because the server function may not exist yet. */
export const isDeletionEnabled = (env) => env?.VITE_ACCOUNT_DELETION === 'on'

// Every key this app (or its sign-in library) writes on the device.
const OWN_KEY = /^(bulbuli[._:-]|sb-|neonVelocity\.|voxelcraft:|wx-)/

export function clearLocalData(storage) {
  try {
    const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index))
    keys.filter((key) => OWN_KEY.test(key)).forEach((key) => storage.removeItem(key))
  } catch {
    // storage blocked: there is nothing this page can clear
  }
}

/** Throws without touching local data when the server did not delete the account. */
export async function deleteAccount({ client, storages, confirm }) {
  if (confirm !== CONFIRM_WORD) throw new Error(`Type ${CONFIRM_WORD} to confirm.`)
  const { error } = await client.rpc('delete_my_account', { confirm: CONFIRM_WORD })
  if (error) throw new Error('Your account could not be deleted. Nothing was removed from this device.')
  try {
    await client.auth.signOut({ scope: 'local' }) // the account is gone, so only this device signs out
  } catch {
    // the saved session is removed below either way
  }
  storages.forEach(clearLocalData)
}
