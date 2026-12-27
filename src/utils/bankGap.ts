export type BankGapStatus = 'upToDate' | 'surplus' | 'missing'

export interface BankGap {
  adjustedAppBalance: number // app balance with the unreconciled movements undone
  status: BankGapStatus
  difference: number // always positive or zero: how much is too much or missing in the app
  expectedBalance: number // what the app should show: bank balance minus the card outstanding
}

// Parses a user-typed amount ("1 234,56", "-12.5"); null when empty or invalid.
export function parseAmount(value: string): number | null {
  const cleaned = value.replace(/[\s  ]/g, '').replace(',', '.')
  if (cleaned === '') return null
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : null
}

// Movements not yet reconciled are not on the bank side yet: their opposite is applied to the app balance
// (an unreconciled debit of -4.30 adds 4.30, an unreconciled credit of +10 removes 10).
export function adjustForUnreconciled(appBalance: number, unreconciledTotal: number): number {
  return appBalance - unreconciledTotal
}

// The bank balance still includes the card purchases that will be debited later (the "encours"),
// while the app already counts them as spent: the app should show bank balance - outstanding.
export function computeBankGap(appBalance: number, unreconciledTotal: number, bankBalance: number, currentOutstanding: number, nextOutstanding: number): BankGap {
  const expectedBalance = bankBalance - Math.abs(currentOutstanding) - Math.abs(nextOutstanding)
  const adjustedAppBalance = adjustForUnreconciled(appBalance, unreconciledTotal)
  const cents = Math.round((adjustedAppBalance - expectedBalance) * 100)
  if (cents === 0) return { adjustedAppBalance, status: 'upToDate', difference: 0, expectedBalance }
  return { adjustedAppBalance, status: cents > 0 ? 'surplus' : 'missing', difference: Math.abs(cents) / 100, expectedBalance }
}

// Label of the line created to close the gap; also how a still unreconciled one is recognised.
export const ADJUSTMENT_LABEL = 'Ajustement comptes'

// Signed amount of that line: a debit when the app shows too much, a credit when money is missing.
export function adjustmentAmount(gap: BankGap): number {
  return gap.status === 'surplus' ? -gap.difference : gap.difference
}
