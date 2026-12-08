import type { ProductSummary } from '../types'

export const SORT_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating-desc', label: 'Rating: high to low' },
  { value: 'rating-asc', label: 'Rating: low to high' },
] as const

export type SortValue = (typeof SORT_OPTIONS)[number]['value']

export const parseSort = (raw: string | null): SortValue =>
  SORT_OPTIONS.find((option) => option.value === raw)?.value ?? ''

export function sortParams(sort: SortValue) {
  if (!sort) return {}
  const [sortBy, order] = sort.split('-') as ['price' | 'rating', 'asc' | 'desc']
  return { sortBy, order }
}

export function sortProducts(products: ProductSummary[], sort: SortValue): ProductSummary[] {
  const { sortBy, order } = sortParams(sort)
  if (!sortBy) return products
  const direction = order === 'asc' ? 1 : -1
  return [...products].sort((a, b) => (a[sortBy] - b[sortBy]) * direction)
}
