import type { Category, CategoryId } from '../types'

// Display names are French (UI text); ids are English (code).
export const CATEGORIES: Category[] = [
  { id: 'housing', name: 'Logement', color: '#15803D' },
  { id: 'food', name: 'Alimentation', color: '#65A30D' },
  { id: 'transport', name: 'Transport', color: '#0F766E' },
  { id: 'leisure', name: 'Loisirs', color: '#B45309' },
  { id: 'other', name: 'Autres', color: '#64748B' },
]

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>
