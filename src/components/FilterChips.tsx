import type { Filters } from '../lib/filters'
import { formatPrice, formatSlug } from '../lib/format'
import { filtersChanged } from '../store/filtersSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

type Chip = { label: string; patch: Partial<Omit<Filters, 'page'>> }

function toChips({ query, categories, brands, minPrice, maxPrice }: Filters): Chip[] {
  const chips: Chip[] = []
  if (query.trim()) chips.push({ label: `Search: ${query.trim()}`, patch: { query: '' } })
  for (const category of categories) {
    chips.push({ label: formatSlug(category), patch: { categories: categories.filter((item) => item !== category) } })
  }
  for (const brand of brands) {
    chips.push({ label: brand, patch: { brands: brands.filter((item) => item !== brand) } })
  }
  if (minPrice !== null) chips.push({ label: `Min ${formatPrice(minPrice)}`, patch: { minPrice: null } })
  if (maxPrice !== null) chips.push({ label: `Max ${formatPrice(maxPrice)}`, patch: { maxPrice: null } })
  return chips
}

export function FilterChips() {
  const filters = useAppSelector((state) => state.filters)
  const dispatch = useAppDispatch()
  const chips = toChips(filters)

  if (chips.length === 0) return null

  return (
    <ul className="chips" aria-label="Active filters">
      {chips.map(({ label, patch }) => (
        <li key={label}>
          <button type="button" aria-label={`Remove ${label}`} onClick={() => dispatch(filtersChanged(patch))}>
            {label} <span aria-hidden="true">×</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
