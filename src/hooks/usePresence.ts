import { useEffect, useState } from 'react'

// Keeps a component mounted while its exit animation runs.
// `mounted`: whether to render at all. `closing`: whether the exit animation should play.
export function usePresence(open: boolean, exitMs = 200) {
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (open) {
      setMounted(true)
      setClosing(false)
      return
    }
    if (!mounted) return

    setClosing(true)
    const timer = setTimeout(() => {
      setMounted(false)
      setClosing(false)
    }, exitMs)
    return () => clearTimeout(timer)
  }, [open, exitMs, mounted])

  return { mounted, closing }
}
