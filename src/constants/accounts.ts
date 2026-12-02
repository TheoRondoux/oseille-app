import type { AccountId } from '../types'

// The two accounts the app knows. Names are fixed for now; balances come from the API.
export const ACCOUNTS: { id: AccountId; name: string }[] = [
  { id: 'main', name: 'Compte principal' },
  { id: 'savings', name: 'Épargne' },
]
