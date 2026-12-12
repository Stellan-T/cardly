import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { toast } from '../../components/toast'

/** Tells the user when a new version is ready and when the app works offline. */
export function PwaPrompt() {
  const {
    needRefresh: [needRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    // Installed apps (iPhone especially) stay suspended instead of relaunching, so the
    // browser rarely checks for a new version on its own. Check when the app comes back
    // to the foreground, and hourly while it stays open.
    onRegisteredSW(_url, registration) {
      if (!registration) return
      let lastCheck = Date.now()
      const check = () => {
        if (!navigator.onLine || Date.now() - lastCheck < 60_000) return
        lastCheck = Date.now()
        registration.update().catch(() => {})
      }
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check()
      })
      setInterval(check, 60 * 60 * 1000)
    },
    onRegisterError(error) {
      console.warn('Service worker registration failed', error)
    },
  })

  useEffect(() => {
    if (offlineReady) {
      toast('Ready to work offline', { kind: 'success' })
      setOfflineReady(false)
    }
  }, [offlineReady, setOfflineReady])

  useEffect(() => {
    if (needRefresh)
      toast('A new version is available', {
        duration: 0,
        action: { label: 'Reload', onClick: () => void updateServiceWorker(true) },
      })
  }, [needRefresh, updateServiceWorker])

  return null
}
