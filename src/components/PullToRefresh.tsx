import { useEffect, useRef, useState } from 'react'
import { IconRefresh } from '@tabler/icons-react'
import { useAccounts } from '../context/AccountsContext'
import { useExpenses } from '../context/ExpensesContext'
import { useMediaQuery } from '../hooks/useMediaQuery'

const THRESHOLD = 70 // pull distance (px) needed to trigger a refresh
const MAX_PULL = 110
const RESISTANCE = 0.5 // the indicator moves slower than the finger

// Mobile pull-to-refresh: dragging down from the top of the page reloads accounts and movements.
export default function PullToRefresh() {
  const isMobile = useMediaQuery('(max-width: 767px)')
  const { refreshAccounts } = useAccounts()
  const { refreshExpenses } = useExpenses()
  const [pull, setPull] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const refreshingRef = useRef(false)
  const refreshRef = useRef<() => Promise<unknown>>(async () => {})
  refreshRef.current = () => Promise.all([refreshAccounts(), refreshExpenses()])

  useEffect(() => {
    if (!isMobile) return
    let startY: number | null = null
    let distance = 0

    const onStart = (e: TouchEvent) => {
      // Only start from the very top of the page, never while a dialog or sheet is open or a refresh is running.
      const blocked = refreshingRef.current || document.querySelector('[aria-modal="true"]') !== null
      startY = window.scrollY <= 0 && !blocked && e.touches.length === 1 ? e.touches[0].clientY : null
      distance = 0
    }
    const onMove = (e: TouchEvent) => {
      if (startY === null) return
      const delta = e.touches[0].clientY - startY
      if (delta <= 0 || window.scrollY > 0) {
        startY = null
        distance = 0
        setPull(0)
        return
      }
      distance = Math.min(delta * RESISTANCE, MAX_PULL)
      setPull(distance)
    }
    const onEnd = async () => {
      const triggered = startY !== null && distance >= THRESHOLD
      startY = null
      distance = 0
      if (!triggered) {
        setPull(0)
        return
      }
      refreshingRef.current = true
      setRefreshing(true)
      setPull(THRESHOLD)
      try {
        await refreshRef.current()
      } finally {
        refreshingRef.current = false
        setRefreshing(false)
        setPull(0)
      }
    }

    document.addEventListener('touchstart', onStart, { passive: true })
    document.addEventListener('touchmove', onMove, { passive: true })
    document.addEventListener('touchend', onEnd)
    document.addEventListener('touchcancel', onEnd)
    return () => {
      document.removeEventListener('touchstart', onStart)
      document.removeEventListener('touchmove', onMove)
      document.removeEventListener('touchend', onEnd)
      document.removeEventListener('touchcancel', onEnd)
    }
  }, [isMobile])

  if (!isMobile || (pull === 0 && !refreshing)) return null

  const progress = Math.min(pull / THRESHOLD, 1)
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center pt-[env(safe-area-inset-top)]"
      style={{ transform: `translateY(${pull - 40}px)`, opacity: progress }}
    >
      <span className="sr-only">{refreshing ? 'Actualisation…' : 'Tirer pour actualiser'}</span>
      <div className="grid size-10 place-items-center rounded-full bg-surface text-brand shadow-lg">
        <IconRefresh
          size={20}
          aria-hidden="true"
          className={refreshing ? 'motion-safe:animate-spin' : ''}
          style={refreshing ? undefined : { transform: `rotate(${progress * 270}deg)` }}
        />
      </div>
    </div>
  )
}
