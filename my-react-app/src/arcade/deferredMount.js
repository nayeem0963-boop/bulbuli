import { useEffect, useState } from 'react'

/**
 * Whether the visitor's connection should skip decorative 3D art entirely: the browser's Data Saver
 * switch is on, or the network is 2G-class. The 3D mascot is about 290 kB gzipped (three.js + the
 * renderer), more than the rest of the home page together.
 * @param {{ saveData?: boolean, effectiveType?: string } | undefined | null} connection navigator.connection
 */
export function shouldSkipHeavyArt(connection) {
  if (!connection) return false
  return connection.saveData === true || connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g'
}

/**
 * True once the page has loaded and the browser is idle, so heavy decorative chunks start downloading
 * after the first paint instead of competing with it. Stays false on Data Saver / 2G connections.
 * @param {number} [timeoutMs] the longest to wait for an idle moment
 */
export function useDeferredMount(timeoutMs = 1500) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (shouldSkipHeavyArt(globalThis.navigator?.connection)) return undefined
    const win = globalThis.window
    if (!win) return undefined
    let cancelled = false
    let handle
    const schedule = () => {
      if (cancelled) return
      if (typeof win.requestIdleCallback === 'function') {
        handle = win.requestIdleCallback(() => setReady(true), { timeout: timeoutMs })
      } else {
        handle = win.setTimeout(() => setReady(true), 600)
      }
    }
    // Wait for the window "load" (page, styles and images done), then for an idle moment.
    const loaded = globalThis.document?.readyState === 'complete'
    if (loaded) schedule()
    else win.addEventListener('load', schedule, { once: true })
    return () => {
      cancelled = true
      win.removeEventListener('load', schedule)
      if (typeof win.cancelIdleCallback === 'function') win.cancelIdleCallback(handle)
      else win.clearTimeout(handle)
    }
  }, [timeoutMs])

  return ready
}
