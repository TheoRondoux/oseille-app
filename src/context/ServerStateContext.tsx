// What the Oseille server told the app at start-up: the saved API config and how the server authenticates.
// Loaded once by App; saving a new config reloads the page.
import { createContext, useContext } from 'react'
import type { ServerState } from '../api/apiConfig'

export const ServerStateContext = createContext<ServerState | null>(null)

export function useServerState(): ServerState {
  const state = useContext(ServerStateContext)
  if (!state) throw new Error('useServerState doit être utilisé sous App')
  return state
}
