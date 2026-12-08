import { useState } from 'react'
import { isPriceRangeInvalid, type Filters } from '../../lib/filters'
import { filtersChanged, filtersCleared } from '../../store/filtersSlice'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { Icon } from '../Icon'
import { CategoryFilter } from './CategoryFilter'
import { CheckboxGroup } from './CheckboxGroup'
import { PriceFilter } from './PriceFilter'

interface Props {
  brands: string[] | undefined
  brandsFailed: boolean
  retryBrands: () => void
}

export function FilterSidebar({ brands, brandsFailed, retryBrands }: Props) {
  const filters = useAppSelector((state) => state.filters)
  const dispatch = useAppDispatch()
  const updateFilters = (patch: Partial<Omit<Filters, 'page'>>) => dispatch(filtersChanged(patch))
  const open = useAppSelector((state) => state.ui.sidebarOpen)
  const [optionSearch, setOptionSearch] = useState('')
  const matches = (label: string) => label.toLowerCase().includes(optionSearch.trim().toLowerCase())

  const brandOptions = [...new Set([...filters.brands, ...(brands ?? [])])].sort((a, b) => a.localeCompare(b))

  return (
    <aside id="filters" className="sidebar" aria-label="Filters" hidden={!open}>
      <div className="field">
        <Icon name="search" />
        <input
          type="search"
          aria-label="Search filter options"
          placeholder="Search..."
          value={optionSearch}
          onChange={(event) => setOptionSearch(event.target.value)}
        />
      </div>
      <button type="button" className="link" onClick={() => dispatch(filtersCleared())}>
        Clear all
      </button>
      <CategoryFilter
        search={matches}
        selected={filters.categories}
        onChange={(categories) => updateFilters({ categories })}
      />
      <PriceFilter
        min={filters.minPrice}
        max={filters.maxPrice}
        invalid={isPriceRangeInvalid(filters)}
        onChange={updateFilters}
      />
      {brandsFailed && (
        <div className="filter" role="alert">
          <p className="hint">Couldn’t load brands.</p>
          <button type="button" className="button" onClick={retryBrands}>
            Retry brands
          </button>
        </div>
      )}
      {brandOptions.length > 0 ? (
        <CheckboxGroup
          legend="Brands"
          options={brandOptions.filter(matches).map((brand) => ({ value: brand, label: brand }))}
          selected={filters.brands}
          onChange={(next) => updateFilters({ brands: next })}
        />
      ) : (
        !brandsFailed && (
          <p className="filter hint">{brands ? 'No brands in this selection.' : 'Loading brands…'}</p>
        )
      )}
    </aside>
  )
}
