import { useEffect, useState } from 'react'
import { useAccounts } from '../context/AccountsContext'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { usePresence } from '../hooks/usePresence'

const EXIT_MS = 180
// Shown at least this long, so a fast load does not just flash the logo.
const MIN_VISIBLE_MS = 1000

// Mobile only: covers the whole page with the app logo until the balance has loaded once (and at least
// MIN_VISIBLE_MS), then fades out. isLoading is only true for the first load (refreshes keep the data on
// screen), so it never comes back.
export default function SplashScreen() {
  const isMobile = useMediaQuery('(max-width: 767px)')
  const { isLoading } = useAccounts()
  const [minElapsed, setMinElapsed] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setMinElapsed(true), MIN_VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [])

  const { mounted, closing } = usePresence(isMobile && (isLoading || !minElapsed), EXIT_MS)

  if (!mounted) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-canvas ${
        closing ? 'animate-overlay-out' : ''
      }`}
    >
      <img src="/favicon.svg" alt="" className="size-24 motion-safe:animate-pulse" />
      <span className="font-display text-[28px] font-semibold text-ink">Oseille</span>
      <span className="sr-only">Chargement…</span>
    </div>
  )
}
