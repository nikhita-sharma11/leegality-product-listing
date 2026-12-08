import { FilterChips } from '../components/FilterChips'
import { FilterSidebar } from '../components/filters/FilterSidebar'
import { Icon } from '../components/Icon'
import { Pagination } from '../components/Pagination'
import { ProductGrid, ProductGridSkeleton } from '../components/ProductGrid'
import { SortSelect } from '../components/SortSelect'
import { StateMessage } from '../components/StateMessage'
import { useProductResults } from '../hooks/useProductResults'
import { useSyncFiltersToUrl } from '../hooks/useSyncFiltersToUrl'
import { filtersCleared, pageChanged } from '../store/filtersSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

export function ProductListingPage() {
  const filters = useAppSelector((state) => state.filters)
  const dispatch = useAppDispatch()
  useSyncFiltersToUrl(filters)
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen)

  const { items, total, totalPages, currentPage, isLoading, isError, retry, ...brandState } =
    useProductResults(filters)

  const setPage = (page: number) => {
    dispatch(pageChanged(page))
    window.scrollTo(0, 0)
  }

  const renderResults = () => {
    if (isLoading) return <ProductGridSkeleton />
    if (isError) {
      return (
        <StateMessage title="Couldn’t load products" action={{ label: 'Try again', onClick: retry }} isError>
          Check your connection and try again.
        </StateMessage>
      )
    }
    if (total === 0) {
      return (
        <StateMessage title="No products match" action={{ label: 'Clear filters', onClick: () => dispatch(filtersCleared()) }}>
          Try widening the price range or removing a filter.
        </StateMessage>
      )
    }
    return (
      <>
        <p className="hint" role="status">
          {total} {total === 1 ? 'product' : 'products'}
        </p>
        <ProductGrid products={items} />
        <Pagination currentPage={currentPage} totalPages={totalPages} onChange={setPage} />
      </>
    )
  }

  return (
    <div className={sidebarOpen ? 'listing' : 'listing full'}>
      <title>Products · ShopList</title>
      <h1 className="visually-hidden">Products</h1>
      <FilterSidebar {...brandState} />
      <section aria-label="Results">
        <div className="results-header">
          <h2 className="results-title">
            <Icon name="search" /> Filters
          </h2>
          <SortSelect />
        </div>
        <FilterChips />
        {renderResults()}
      </section>
    </div>
  )
}
