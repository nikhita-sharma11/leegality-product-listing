import type { ProductSummary } from '../types'
import { parseSort, sortProducts, type SortValue } from './sort'

export const PAGE_SIZE = 8

export interface Filters {
  query: string
  categories: string[]
  brands: string[]
  minPrice: number | null
  maxPrice: number | null
  sort: SortValue
  page: number
}

function parsePrice(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null
  const value = Number(raw)
  return Number.isFinite(value) && value >= 0 ? value : null
}

export function parseFilters(params: URLSearchParams): Filters {
  const page = Number(params.get('page'))
  return {
    query: params.get('q') ?? '',
    categories: params.getAll('category'),
    brands: params.getAll('brand'),
    minPrice: parsePrice(params.get('min')),
    maxPrice: parsePrice(params.get('max')),
    sort: parseSort(params.get('sort')),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

export function toSearchParams(filters: Filters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.query) params.set('q', filters.query)
  filters.categories.forEach((category) => params.append('category', category))
  filters.brands.forEach((brand) => params.append('brand', brand))
  if (filters.minPrice !== null) params.set('min', String(filters.minPrice))
  if (filters.maxPrice !== null) params.set('max', String(filters.maxPrice))
  if (filters.sort) params.set('sort', filters.sort)
  if (filters.page > 1) params.set('page', String(filters.page))
  return params
}

export const isPriceRangeInvalid = ({ minPrice, maxPrice }: Filters) =>
  minPrice !== null && maxPrice !== null && minPrice > maxPrice

export const canPaginateOnServer = (filters: Filters) =>
  filters.categories.length <= 1 &&
  filters.brands.length === 0 &&
  filters.minPrice === null &&
  filters.maxPrice === null &&
  filters.query.trim() === ''

export function filterProducts(products: ProductSummary[], filters: Filters): ProductSummary[] {
  const query = filters.query.trim().toLowerCase()
  const brands = new Set(filters.brands)
  const usePrice = !isPriceRangeInvalid(filters)

  const matches = products.filter((product) => {
    if (query && !`${product.title} ${product.brand ?? ''}`.toLowerCase().includes(query)) return false
    if (brands.size > 0 && !(product.brand && brands.has(product.brand))) return false
    if (usePrice && filters.minPrice !== null && product.price < filters.minPrice) return false
    if (usePrice && filters.maxPrice !== null && product.price > filters.maxPrice) return false
    return true
  })

  return sortProducts(matches, filters.sort)
}

export function uniqueBrands(products: ProductSummary[]): string[] {
  const brands = new Set(products.flatMap((product) => (product.brand ? [product.brand] : [])))
  return [...brands].sort((a, b) => a.localeCompare(b))
}

export function paginate<T>(items: T[], page: number, pageSize = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * pageSize
  return { items: items.slice(start, start + pageSize), currentPage, totalPages }
}
