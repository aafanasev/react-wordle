import { useEffect } from 'react'
import { WAKE_LOCK_IDLE_MS } from '../constants/settings'

// TypeScript 4.5 doesn't ship Screen Wake Lock API types
type WakeLockSentinel = {
  released: boolean
  release: () => Promise<void>
}

type NavigatorWithWakeLock = {
  wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinel> }
}

/**
 * Keeps the screen on while `isActive`, until the player has been idle for
 * WAKE_LOCK_IDLE_MS. Does nothing in browsers without wake lock support.
 */
export const useWakeLock = (isActive: boolean) => {
  useEffect(() => {
    const { wakeLock } = navigator as NavigatorWithWakeLock
    if (!isActive || !wakeLock) {
      return
    }

    let sentinel: WakeLockSentinel | null = null
    let isRequesting = false
    let isWanted = false
    let idleTimer: number | undefined

    const acquire = async () => {
      if (isRequesting || (sentinel && !sentinel.released)) {
        return
      }
      isRequesting = true
      try {
        sentinel = await wakeLock.request('screen')
        if (!isWanted) {
          release()
        }
      } catch {
        // denied, e.g. low battery or no user gesture yet;
        // the next interaction tries again
      } finally {
        isRequesting = false
      }
    }

    const release = () => {
      isWanted = false
      window.clearTimeout(idleTimer)
      sentinel?.release().catch(() => {})
      sentinel = null
    }

    const keepAwake = () => {
      isWanted = true
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(release, WAKE_LOCK_IDLE_MS)
      acquire()
    }

    // the browser drops the lock whenever the page gets hidden
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        keepAwake()
      } else {
        release()
      }
    }

    onVisibilityChange()
    document.addEventListener('visibilitychange', onVisibilityChange)
    document.addEventListener('click', keepAwake)
    document.addEventListener('keydown', keepAwake)

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      document.removeEventListener('click', keepAwake)
      document.removeEventListener('keydown', keepAwake)
      release()
    }
  }, [isActive])
}
