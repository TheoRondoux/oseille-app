// Test results of the endpoints being configured. Only read-only endpoints can be tested (see endpointTests).
// A result is dropped when what it tested changes, and a test that finishes after such a change is ignored.
import { useCallback, useRef, useState } from 'react'
import type { ApiConfig } from '../../api/apiConfig'
import type { EndpointKey } from '../../api/endpoints'
import { endpointTests } from '../../api/http'

export type TestResult = { status: 'pending' } | { status: 'ok'; ms: number } | { status: 'error'; message: string }
export type TestResults = Partial<Record<EndpointKey, TestResult>>

export function isTestable(key: EndpointKey): boolean {
  return key in endpointTests
}

// Calls the endpoint with the given config and times it. Never throws.
export async function testEndpoint(key: EndpointKey, config: ApiConfig): Promise<TestResult> {
  const test = endpointTests[key]
  if (!test) return { status: 'error', message: 'Endpoint non testable' }
  const start = performance.now()
  try {
    await test(config)
    return { status: 'ok', ms: Math.round(performance.now() - start) }
  } catch (e) {
    return { status: 'error', message: e instanceof Error ? e.message : 'Échec du test' }
  }
}

export function useEndpointTests() {
  const [results, setResults] = useState<TestResults>({})
  const generation = useRef<Partial<Record<EndpointKey, number>>>({})

  const set = useCallback((key: EndpointKey, result: TestResult | undefined) => {
    setResults((previous) => {
      const next = { ...previous }
      if (result) next[key] = result
      else delete next[key]
      return next
    })
  }, [])

  const run = useCallback(
    async (key: EndpointKey, config: ApiConfig): Promise<TestResult> => {
      const current = (generation.current[key] ?? 0) + 1
      generation.current[key] = current
      set(key, { status: 'pending' })
      const result = await testEndpoint(key, config)
      if (generation.current[key] === current) set(key, result)
      return result
    },
    [set],
  )

  // Tests every configured endpoint that can be tested, in parallel.
  const runAll = useCallback(
    async (config: ApiConfig): Promise<TestResults> => {
      const keys = (Object.keys(config.endpoints) as EndpointKey[]).filter(isTestable)
      const done = await Promise.all(keys.map(async (key) => [key, await run(key, config)] as const))
      return Object.fromEntries(done)
    },
    [run],
  )

  // Forgets results (all of them when no key is given), e.g. after the URL or a path changed.
  const reset = useCallback((key?: EndpointKey) => {
    const keys = key ? [key] : (Object.keys(generation.current) as EndpointKey[])
    for (const k of keys) generation.current[k] = (generation.current[k] ?? 0) + 1
    setResults((previous) => {
      if (!key) return {}
      const next = { ...previous }
      delete next[key]
      return next
    })
  }, [])

  return { results, run, runAll, reset, set }
}
