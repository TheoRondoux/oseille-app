// GET /spendings/balance: the balance of the main account.
// TODO: the savings balance has no endpoint yet.
import { request } from './client'

interface BalanceResponse {
  status?: string
  body?: { balance: number }
  balance?: number
}

// The endpoint wraps its payload in { status, body }: unwrap it when present.
function readBalance(data: BalanceResponse): number {
  const balance = data.body?.balance ?? data.balance
  if (typeof balance !== 'number') throw new Error('Solde introuvable dans la réponse')
  return balance
}

export async function fetchMainBalance(): Promise<number> {
  return readBalance(await request<BalanceResponse>('/spendings/balance'))
}
