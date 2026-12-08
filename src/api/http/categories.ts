// "Lister les catégories" (default GET /categories): the category labels, emoji included (e.g. "🔎Divers").
import { toCategory } from '../../constants/categories'
import type { Category, NewCategory } from '../../types'
import type { ApiConfig } from '../apiConfig'
import { request } from './client'

interface CategoriesResponse {
  categories: string[]
}

export async function fetchCategories(config?: ApiConfig): Promise<Category[]> {
  const data = await request<CategoriesResponse | null>('categories', {}, config)
  if (!Array.isArray(data?.categories)) throw new Error('Champ « categories » introuvable dans la réponse')
  return data.categories.map(toCategory)
}

// "Ajouter une catégorie" (default POST /categories): the name, and the emoji when there is one.
export async function putCategory(input: NewCategory): Promise<void> {
  await request<unknown>('createCategory', {
    body: { name: input.name, ...(input.emoji ? { emoji: input.emoji } : {}) },
  })
}
