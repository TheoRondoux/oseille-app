// "Lister les catégories" (default GET /categories): the category labels, emoji included (e.g. "🔎Divers").
import { toCategory } from '../../constants/categories'
import type { Category } from '../../types'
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
