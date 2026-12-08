import { createApi, fetchBaseQuery, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react'
import { PAGE_SIZE } from '../lib/filters'
import { sortParams, type SortValue } from '../lib/sort'
import type { Category, Product, ProductSummary } from '../types'

const LIST_FIELDS = 'title,price,rating,brand,category,thumbnail'

interface ListResponse {
  products: ProductSummary[]
  total: number
}

const listUrl = (category?: string) =>
  category ? `products/category/${encodeURIComponent(category)}` : 'products'

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://dummyjson.com/', timeout: 10_000 }),
  keepUnusedDataFor: 300,
  endpoints: (build) => ({
    getCategories: build.query<Category[], void>({
      query: () => 'products/categories',
    }),
    getProductPage: build.query<ListResponse, { category?: string; page: number; sort: SortValue }>({
      query: ({ category, page, sort }) => ({
        url: listUrl(category),
        params: { limit: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE, select: LIST_FIELDS, ...sortParams(sort) },
      }),
    }),
    getProductList: build.query<ProductSummary[], string[]>({
      async queryFn(categories, _api, _extra, baseQuery) {
        const slugs = categories.length > 0 ? categories : [undefined]
        const results = await Promise.all(
          slugs.map((slug) => baseQuery({ url: listUrl(slug), params: { limit: 0, select: LIST_FIELDS } })),
        )
        const failed = results.find((result) => result.error)
        if (failed) return { error: failed.error as FetchBaseQueryError }
        return { data: results.flatMap((result) => (result.data as ListResponse).products) }
      },
    }),
    getProduct: build.query<Product, string>({
      query: (id) => `products/${encodeURIComponent(id)}`,
    }),
  }),
})

export const {
  useGetCategoriesQuery,
  useGetProductListQuery,
  useGetProductPageQuery,
  useGetProductQuery,
} = productsApi
