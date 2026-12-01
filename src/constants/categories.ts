import type { Category, CategoryId } from '../types'

export const CATEGORIES: Category[] = [
  { id: 'logement', name: 'Logement', color: '#15803D' },
  { id: 'alimentation', name: 'Alimentation', color: '#65A30D' },
  { id: 'transport', name: 'Transport', color: '#0F766E' },
  { id: 'loisirs', name: 'Loisirs', color: '#B45309' },
  { id: 'autres', name: 'Autres', color: '#64748B' },
]

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>
