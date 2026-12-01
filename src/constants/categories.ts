import type { Category, CategoryId } from '../types'

// Categories come from the sheet (GET /categories): colors are given by position in that list.
const PALETTE = [
  '#15803D', '#B45309', '#0F766E', '#65A30D', '#0369A1', '#BE185D', '#CA8A04', '#7C3AED', '#C2410C',
  '#4D7C0F', '#0E7490', '#9F1239', '#A16207', '#6D28D9', '#166534', '#1D4ED8', '#B91C1C',
]

// Color for movements whose category is empty or no longer in the sheet's list.
export const FALLBACK_CATEGORY_COLOR = '#64748B'

// Label for an expense whose category is left to automatic selection.
export const AUTO_CATEGORY_LABEL = 'Sélection automatique'

// "🔎Divers" -> { emoji: "🔎", name: "Divers" }. Labels without an emoji keep an empty emoji.
export function splitCategoryLabel(raw: string): { emoji: string; name: string } {
  const match = raw.trim().match(/^([^\p{L}\p{N}]*)(.*)$/u)
  return { emoji: match?.[1].trim() ?? '', name: match?.[2].trim() || raw.trim() }
}

export function toCategory(raw: string, index: number): Category {
  const { emoji, name } = splitCategoryLabel(raw)
  return { id: raw.trim(), name, emoji, color: PALETTE[index % PALETTE.length] }
}

// "🔎Divers" -> "🔎 Divers". Works on the raw label, so it needs no category list.
export function getCategoryName(id: CategoryId | null): string {
  if (id === null) return AUTO_CATEGORY_LABEL
  const { emoji, name } = splitCategoryLabel(id)
  return emoji ? `${emoji} ${name}` : name
}
