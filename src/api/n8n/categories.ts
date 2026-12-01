// GET /categories: the category labels of the sheet, emoji included (e.g. "🔎Divers").
import { toCategory } from '../../constants/categories'
import type { Category } from '../../types'
import { request } from './client'

interface CategoriesResponse {
  categories: string[]
}

export async function fetchCategories(): Promise<Category[]> {
  const data = await request<CategoriesResponse>('/categories')
  return data.categories.map(toCategory)
}
