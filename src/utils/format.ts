const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
const dayMonth = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })

export function formatEur(value: number): string {
  return eur.format(value)
}

export function formatDay(isoDate: string): string {
  return dayMonth.format(new Date(isoDate))
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}
