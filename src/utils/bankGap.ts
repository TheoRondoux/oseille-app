export type BankGapStatus = 'upToDate' | 'surplus' | 'missing'

export interface BankGap {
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

// The bank balance still includes the card purchases that will be debited later (the "encours"),
// while the app already counts them as spent: the app should show bank balance - outstanding.
export function computeBankGap(appBalance: number, bankBalance: number, currentOutstanding: number, nextOutstanding: number): BankGap {
  const expectedBalance = bankBalance - Math.abs(currentOutstanding) - Math.abs(nextOutstanding)
  const cents = Math.round((appBalance - expectedBalance) * 100)
  if (cents === 0) return { status: 'upToDate', difference: 0, expectedBalance }
  return { status: cents > 0 ? 'surplus' : 'missing', difference: Math.abs(cents) / 100, expectedBalance }
}
