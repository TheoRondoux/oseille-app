// Account balances, loaded once when the app starts and reloaded only through refreshAccounts().
// Adding a movement is what calls it (see useCreateExpense).
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { api } from '../api/n8n'
import type { Account } from '../types'
import { useRefreshableResource } from './useRefreshableResource'

interface AccountsContextValue {
  accounts: Account[]
  isLoading: boolean
  error: Error | null
  refreshAccounts: () => Promise<void>
}

const AccountsContext = createContext<AccountsContextValue | null>(null)

export function AccountsProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, error, refresh } = useRefreshableResource<Account[]>(() => api.getAccounts(), [])

  const value = useMemo(
    () => ({ accounts: data, isLoading, error, refreshAccounts: refresh }),
    [data, isLoading, error, refresh],
  )

  return <AccountsContext.Provider value={value}>{children}</AccountsContext.Provider>
}

export function useAccounts(): AccountsContextValue {
  const context = useContext(AccountsContext)
  if (!context) throw new Error('useAccounts doit être utilisé dans un AccountsProvider')
  return context
}
