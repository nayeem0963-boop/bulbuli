import { SAVED_LIMIT, parseBuild, serializeBuild } from './engine.js'

// A player's own builds, kept on this device (one list per player; guests share "guest").
const storageKey = (playerId) => `bulbuli-roboforge-builds.${playerId || 'guest'}`

export function loadSavedBuilds(playerId, storage = globalThis.localStorage) {
  try {
    const list = JSON.parse(storage.getItem(storageKey(playerId)) ?? '[]')
    if (!Array.isArray(list)) return []
    return list
      .map((item) => {
        const build = parseBuild(item?.build)
        return build && typeof item.id === 'string' ? { id: item.id, name: String(item.name ?? '').slice(0, 30), build } : null
      })
      .filter(Boolean)
      .slice(0, SAVED_LIMIT)
  } catch {
    return []
  }
}

/** Returns false if the browser would not store it (private mode, full storage). */
export function storeSavedBuilds(playerId, list, storage = globalThis.localStorage) {
  try {
    storage.setItem(storageKey(playerId), JSON.stringify(list.map(({ id, name, build }) => ({ id, name, build: serializeBuild(build) }))))
    return true
  } catch {
    return false
  }
}
