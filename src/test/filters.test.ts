import { describe, expect, it } from 'vitest'
import { canPaginateOnServer, filterProducts, paginate, parseFilters, toSearchParams, uniqueBrands } from '../lib/filters'
import { pageItems } from '../lib/pageItems'
import type { ProductSummary } from '../types'

const product = (id: number, price: number, brand?: string): ProductSummary => ({
  id,
  price,
  brand,
  title: `Item ${id}`,
  rating: 4,
  category: 'beauty',
  thumbnail: '',
})

const products = [product(1, 10, 'Acme'), product(2, 50, 'Bolt'), product(3, 90), product(4, 100, 'Acme')]
const ids = (query: string) => filterProducts(products, parseFilters(new URLSearchParams(query))).map((p) => p.id)

describe('filterProducts', () => {
  it('combines brand and price filters', () => {
    expect(ids('brand=Acme&max=50')).toEqual([1])
  })

  it('treats multiple brands as either', () => {
    expect(ids('brand=Acme&brand=Bolt')).toEqual([1, 2, 4])
  })

  it('includes the price bounds', () => {
    expect(ids('min=50&max=90')).toEqual([2, 3])
  })

  it('ignores an inverted price range', () => {
    expect(ids('min=90&max=10')).toEqual([1, 2, 3, 4])
  })

  it('sorts the filtered products by price', () => {
    expect(ids('brand=Acme&sort=price-desc')).toEqual([4, 1])
    expect(ids('sort=price-asc')).toEqual([1, 2, 3, 4])
  })

  it('ignores an unknown sort value', () => {
    expect(parseFilters(new URLSearchParams('sort=name-asc')).sort).toBe('')
  })

  it('searches title and brand', () => {
    expect(ids('q=bolt')).toEqual([2])
    expect(ids('q=item 3')).toEqual([3])
  })
})

describe('URL state', () => {
  it('round-trips every filter', () => {
    const query = 'q=red&category=beauty&category=furniture&brand=Acme&min=5&max=20&sort=rating-desc&page=3'
    expect(toSearchParams(parseFilters(new URLSearchParams(query))).toString()).toBe(query)
  })

  it('falls back safely on junk values', () => {
    expect(parseFilters(new URLSearchParams('min=abc&max=-4&page=0'))).toMatchObject({
      minPrice: null,
      maxPrice: null,
      page: 1,
    })
  })
})

describe('pagination', () => {
  it('clamps a page beyond the end', () => {
    expect(paginate([1, 2, 3], 9, 2)).toEqual({ items: [3], currentPage: 2, totalPages: 2 })
  })

  it('shows five page numbers around the current one', () => {
    expect(pageItems(1, 25)).toEqual([1, 2, 3, 4, 5])
    expect(pageItems(10, 25)).toEqual([8, 9, 10, 11, 12])
    expect(pageItems(25, 25)).toEqual([21, 22, 23, 24, 25])
    expect(pageItems(2, 3)).toEqual([1, 2, 3])
  })

  it('uses the API only when it can apply every filter', () => {
    const server = (query: string) => canPaginateOnServer(parseFilters(new URLSearchParams(query)))
    expect(server('category=beauty&page=2')).toBe(true)
    expect(server('category=beauty&category=furniture')).toBe(false)
    expect(server('brand=Acme')).toBe(false)
    expect(server('min=5')).toBe(false)
  })
})

it('lists each brand once and skips missing ones', () => {
  expect(uniqueBrands(products)).toEqual(['Acme', 'Bolt'])
})
