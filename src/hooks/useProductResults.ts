import { useEffect } from 'react'
import { canPaginateOnServer, filterProducts, PAGE_SIZE, paginate, uniqueBrands, type Filters } from '../lib/filters'
import { pageChanged } from '../store/filtersSlice'
import { useAppDispatch } from '../store/hooks'
import { useGetProductListQuery, useGetProductPageQuery } from '../store/productsApi'

export function useProductResults(filters: Filters) {
  const dispatch = useAppDispatch()
  const categories = [...filters.categories].sort()
  const serverPaged = canPaginateOnServer(filters)

  const list = useGetProductListQuery(categories)
  const page = useGetProductPageQuery(
    { category: categories[0], page: filters.page, sort: filters.sort },
    { skip: !serverPaged },
  )

  const active = serverPaged ? page : list
  const client = paginate(filterProducts(list.currentData ?? [], filters), filters.page)
  const total = serverPaged ? (page.currentData?.total ?? 0) : filterProducts(list.currentData ?? [], filters).length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const pastEnd = Boolean(active.currentData) && total > 0 && filters.page > totalPages
  useEffect(() => {
    if (pastEnd) dispatch(pageChanged(totalPages))
  }, [pastEnd, totalPages, dispatch])

  return {
    items: serverPaged ? (page.currentData?.products ?? []) : client.items,
    total,
    totalPages,
    currentPage: Math.min(filters.page, totalPages),
    isLoading: pastEnd || (!active.currentData && !active.isError),
    isError: !active.currentData && active.isError,
    brands: list.currentData && uniqueBrands(list.currentData),
    brandsFailed: !list.currentData && list.isError,
    retryBrands: list.refetch,
    retry: () => {
      if (list.isError) list.refetch()
      if (serverPaged && page.isError) page.refetch()
    },
  }
}
