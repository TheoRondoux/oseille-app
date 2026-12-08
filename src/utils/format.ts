import { getPreferences, type Currency } from '../api/preferences'

const currencyFormats = {} as Record<Currency, Intl.NumberFormat>
const dayMonth = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const fullDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
const dayMonthYear = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })

// An amount in the currency chosen in the settings.
export function formatMoney(value: number): string {
  const { currency } = getPreferences()
  currencyFormats[currency] ??= new Intl.NumberFormat('fr-FR', { style: 'currency', currency })
  return currencyFormats[currency].format(value)
}

// Depends on the date format chosen in the settings.
// text: "6 déc." for the current year, "6 déc. 2025" / "6 janv. 2027" for any other year.
// dmy: "06/12/2026". iso: "2026-12-06".
export function formatDay(isoDate: string): string {
  const { dateFormat } = getPreferences()
  if (dateFormat === 'iso') return isoDate.slice(0, 10)
  if (dateFormat === 'dmy') return `${isoDate.slice(8, 10)}/${isoDate.slice(5, 7)}/${isoDate.slice(0, 4)}`
  const date = new Date(isoDate)
  const isOtherYear = Number(isoDate.slice(0, 4)) !== new Date().getFullYear()
  return (isOtherYear ? dayMonthYear : dayMonth).format(date)
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

// A Date as "yyyy-mm-dd" in local time.
export function localIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// Current month as "yyyy-mm", in local time (toISOString would use UTC and be off around midnight).
export function currentMonthIso(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

// Most recent movement date (ISO yyyy-mm-dd), or null when there is no movement.
export function latestDate(items: { date: string }[]): string | null {
  return items.reduce<string | null>((latest, item) => (latest === null || item.date > latest ? item.date : latest), null)
}

// "Compte principal · au 6 déc." — the balance is as of the latest movement; no date if none.
export function asOfLabel(name: string, isoDate: string | null): string {
  return isoDate ? `${name} · au ${formatDay(isoDate)}` : name
}

// Today as "3 décembre 2026".
export function formatToday(now: Date = new Date()): string {
  return fullDate.format(now)
}

// "Bonjour" during the day, "Bonsoir" from 6 pm.
export function greeting(now: Date = new Date()): string {
  return now.getHours() >= 18 ? 'Bonsoir' : 'Bonjour'
}
