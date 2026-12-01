// Loads a resource once on mount and again only when refresh() is called: no refetch on navigation,
// window focus or timers. Used by the providers in this folder.
import { useCallback, useEffect, useRef, useState } from 'react'

export interface RefreshableResource<T> {
  data: T
  setData: (update: (previous: T) => T) => void
  isLoading: boolean
  error: Error | null
  refresh: () => Promise<void>
}

export function useRefreshableResource<T>(load: () => Promise<T>, initial: T): RefreshableResource<T> {
  const [data, setDataState] = useState<T>(initial)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  // Only the latest request may write the state, so a slow older response never overwrites a newer one.
  const latestRequest = useRef(0)
  const loadRef = useRef(load)
  loadRef.current = load

  const refresh = useCallback(async () => {
    const request = ++latestRequest.current
    try {
      const next = await loadRef.current()
      if (request !== latestRequest.current) return
      setDataState(next)
      setError(null)
    } catch (e) {
      if (request !== latestRequest.current) return
      // Keep the previous data on screen: a failed reload should not blank it.
      setError(e instanceof Error ? e : new Error('Chargement impossible'))
    } finally {
      if (request === latestRequest.current) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const setData = useCallback((update: (previous: T) => T) => setDataState(update), [])

  return { data, setData, isLoading, error, refresh }
}
