// "Lire les soldes" (default GET /spendings/balance?account=main|savings): the balance of one account.
import type { AccountId } from '../../types'
import type { ApiConfig } from '../apiConfig'
import { request } from './client'

interface BalanceResponse {
  status?: string
  body?: { balance: number }
  balance?: number
}

// The endpoint may wrap its payload in { status, body }: unwrap it when present.
function readBalance(data: BalanceResponse | null): number {
  const balance = data?.body?.balance ?? data?.balance
  if (typeof balance !== 'number') throw new Error('Solde introuvable dans la réponse')
  return balance
}

export async function fetchBalance(account: AccountId, config?: ApiConfig): Promise<number> {
  return readBalance(await request<BalanceResponse | null>('balance', { params: { account } }, config))
}
